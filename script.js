/* =========================================================
   SEM BARREIRAS — comportamento da Tela 1
   1. escolher frases (até 3)
   2. ativar o Continuar quando houver pelo menos 1
   3. guardar as escolhas só neste aparelho (localStorage)
   ========================================================= */

const LIMITE = 3;
const CHAVE = "sem-barreiras:frases";

const frases = Array.from(document.querySelectorAll(".frase"));
const botaoContinuar = document.getElementById("botao-continuar");


/* --- guardar e recuperar ----------------------------------- */

// O localStorage pode falhar (modo privado, armazenamento cheio).
// Se falhar, o app segue funcionando — só não lembra das escolhas.
function salvar(textos) {
    try {
        localStorage.setItem(CHAVE, JSON.stringify(textos));
    } catch (erro) {
        /* sem armazenamento: tudo bem */
    }
}

function recuperar() {
    try {
        const salvo = JSON.parse(localStorage.getItem(CHAVE));
        return Array.isArray(salvo) ? salvo : [];
    } catch (erro) {
        return [];
    }
}


/* --- estado da tela ---------------------------------------- */

function escolhidas() {
    return frases.filter((frase) => frase.getAttribute("aria-pressed") === "true");
}

// Atualiza tudo que depende de quantas frases estão escolhidas.
function atualizar() {
    const total = escolhidas().length;
    const cheio = total >= LIMITE;

    botaoContinuar.disabled = total === 0;

    // Com 3 escolhidas, as outras ficam em pausa (dá para desmarcar e trocar).
    frases.forEach((frase) => {
        const pausada = cheio && frase.getAttribute("aria-pressed") !== "true";
        frase.setAttribute("aria-disabled", String(pausada));
    });

    salvar(escolhidas().map((frase) => frase.textContent.trim()));
}

function alternar(frase) {
    const marcada = frase.getAttribute("aria-pressed") === "true";

    if (!marcada && escolhidas().length >= LIMITE) {
        return; // limite atingido: ignora com calma, sem alerta
    }

    frase.setAttribute("aria-pressed", String(!marcada));
    atualizar();
}


/* --- início ------------------------------------------------ */

const salvas = recuperar().slice(0, LIMITE);
frases.forEach((frase) => {
    if (salvas.includes(frase.textContent.trim())) {
        frase.setAttribute("aria-pressed", "true");
    }
    frase.addEventListener("click", () => alternar(frase));
});

atualizar();
