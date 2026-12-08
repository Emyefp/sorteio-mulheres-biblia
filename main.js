import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";
import "./style.css";

const form = document.querySelector("#draw-form");
const nameInput = document.querySelector("#person-name");
const drawButton = document.querySelector("#draw-button");
const resultCard = document.querySelector("#result");
const resultName = document.querySelector("#result-name");
const resultMessage = document.querySelector("#result-message");
const status = document.querySelector("#status");
const shareButton = document.querySelector("#share-button");
const remainingCount = document.querySelector("#remaining-count");

const configured = !SUPABASE_URL.includes("SEU-PROJETO") && !SUPABASE_PUBLISHABLE_KEY.includes("SUA_CHAVE");
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;

function showStatus(message, kind = "info") {
  status.textContent = message;
  status.dataset.kind = kind;
  status.hidden = false;
}

async function connectAnonymousVisitor() {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (session?.user) return;
  const { error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
}

async function updateRemainingCount() {
  const { data, error } = await supabase.rpc("names_remaining");
  if (!error && Number.isInteger(data)) {
    remainingCount.textContent = `${data} ${data === 1 ? "nome disponível" : "nomes disponíveis"}`;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submittedName = nameInput.value.trim();
  if (!submittedName) {
    nameInput.focus();
    return;
  }
  if (!supabase) {
    showStatus("O site ainda precisa ser conectado ao banco de dados. Siga o passo a passo do README.", "error");
    return;
  }

  drawButton.disabled = true;
  drawButton.querySelector("span:first-child").textContent = "Sorteando…";
  resultCard.hidden = true;
  status.hidden = true;

  try {
    await connectAnonymousVisitor();
    const { data, error } = await supabase.rpc("draw_biblical_woman", { participant_name: submittedName });
    if (error) throw error;
    if (!data?.name) {
      showStatus("Todos os nomes desta lista já foram sorteados. Obrigada por participar!", "complete");
      return;
    }
    resultName.textContent = data.name;
    resultMessage.textContent = `Que alegria, ${submittedName}! Agora você pode conhecer a história de ${data.name}.`;
    resultCard.hidden = false;
    await updateRemainingCount();
  } catch (error) {
    console.error(error);
    showStatus("Não foi possível concluir o sorteio agora. Confira sua conexão ou tente novamente.", "error");
  } finally {
    drawButton.disabled = false;
    drawButton.querySelector("span:first-child").textContent = "Sortear meu nome";
  }
});

shareButton.addEventListener("click", async () => {
  const text = `Eu tirei ${resultName.textContent} no sorteio Mulheres da Bíblia!\n${location.href}`;
  shareButton.disabled = true;
  shareButton.setAttribute("aria-busy", "true");

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const temporaryInput = document.createElement("textarea");
      temporaryInput.value = text;
      temporaryInput.setAttribute("readonly", "");
      temporaryInput.style.position = "fixed";
      temporaryInput.style.opacity = "0";
      document.body.append(temporaryInput);
      temporaryInput.select();
      const copied = document.execCommand("copy");
      temporaryInput.remove();
      if (!copied) throw new Error("Não foi possível copiar o resultado.");
    }

    showStatus("Resultado e link copiados! Agora é só colar onde quiser compartilhar.", "complete");
  } catch (error) {
    console.error(error);
    showStatus("Não foi possível copiar automaticamente. Tente novamente ou copie o link do site.", "error");
  } finally {
    shareButton.disabled = false;
    shareButton.removeAttribute("aria-busy");
  }
});

if (supabase) {
  connectAnonymousVisitor()
    .then(updateRemainingCount)
    .catch((error) => {
      console.error(error);
      showStatus("Não foi possível conectar ao sorteio. Confira a configuração do Supabase.", "error");
    });
} else {
  remainingCount.textContent = "Pronto para conectar";
}

