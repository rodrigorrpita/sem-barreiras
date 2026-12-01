/* =========================================================
   SEM BARREIRAS — comportamento
   1. Tela 1: escolher frases (até 3) e guardar no aparelho
   2. Emoção principal: a que mais aparece nas frases escolhidas
   3. Navegação: mostrar uma tela e esconder as outras
   ========================================================= */

const LIMITE = 3;
const CHAVE = "sem-barreiras:frases";

// nome de cada emoção como aparece para a pessoa
const NOMES_EMOCOES = {
    "inseguranca": "Insegurança",
    "ansiedade": "Ansiedade",
    "comparacao": "Comparação nas redes",
    "excesso-de-tela": "Excesso de tela",
};

// As 6 opções da Tela 2 para cada emoção, sempre na mesma ordem
// (a tela fica previsível). Textos do documento da Tela 2.
const CONTEXTOS = {
    "inseguranca": [
        "Trabalho ou carreira",
        "Relacionamento",
        "Aparência ou corpo",
        "Comparação com outros",
        "Não sou bom o bastante",
        "Futuro incerto",
    ],
    "ansiedade": [
        "Algo que vai acontecer",
        "Trabalho ou estudos",
        "Dinheiro",
        "Saúde",
        "Relações",
        "Coisa demais ao mesmo tempo",
    ],
    "comparacao": [
        "Vida e conquistas dos outros",
        "Aparência",
        "Sucesso profissional",
        "Relacionamentos alheios",
        "Curtidas e reações",
        "Minha vida parece pouco",
    ],
    "excesso-de-tela": [
        "Redes sociais sem parar",
        "Notícias que pesam",
        "Trabalho no celular",
        "Sono prejudicado",
        "Não consigo largar",
        "Longe das pessoas",
    ],
};

const frases = Array.from(document.querySelectorAll(".frase"));
const botaoContinuar = document.getElementById("botao-continuar");
const botaoVoltar = document.getElementById("botao-voltar");
const etiquetaEmocao = document.getElementById("etiqueta-emocao");
const listaContextos = document.getElementById("lista-contextos");

// Frases escolhidas, NA ORDEM em que foram tocadas.
// A ordem importa: no empate, vale a frase marcada primeiro.
let selecionadas = [];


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

function textoDa(frase) {
    return frase.textContent.trim();
}


/* --- 1. Tela 1: estado das frases -------------------------- */

// Atualiza tudo que depende das frases escolhidas.
function atualizar() {
    const cheio = selecionadas.length >= LIMITE;

    botaoContinuar.disabled = selecionadas.length === 0;

    frases.forEach((frase) => {
        const marcada = selecionadas.includes(frase);
        frase.setAttribute("aria-pressed", String(marcada));
        // Com 3 escolhidas, as outras ficam em pausa (dá para desmarcar e trocar).
        frase.setAttribute("aria-disabled", String(cheio && !marcada));
    });

    salvar(selecionadas.map(textoDa));
}

function alternar(frase) {
    if (selecionadas.includes(frase)) {
        // já marcada: tira da lista
        selecionadas = selecionadas.filter((outra) => outra !== frase);
    } else if (selecionadas.length < LIMITE) {
        // nova: entra no fim da lista
        selecionadas.push(frase);
    } else {
        return; // limite atingido: ignora com calma, sem alerta
    }

    atualizar();
}


/* --- 2. Emoção principal ----------------------------------- */

// A emoção que mais aparece nas frases escolhidas.
// Empate: vence a que apareceu primeiro na ordem de escolha.
function emocaoPrincipal() {
    const contagem = {};
    selecionadas.forEach((frase) => {
        const emocao = frase.dataset.emocao;
        contagem[emocao] = (contagem[emocao] || 0) + 1;
    });

    let principal = null;
    selecionadas.forEach((frase) => {
        const emocao = frase.dataset.emocao;
        // ">" (e não ">=") mantém a primeira em caso de empate
        if (principal === null || contagem[emocao] > contagem[principal]) {
            principal = emocao;
        }
    });

    return principal;
}


/* --- Tela 2: montar as opções da emoção -------------------- */

// Cria os 6 botões de contexto da emoção, do zero.
// (O comportamento de marcar/desmarcar vem no Passo 5d.)
function montarContextos(emocao) {
    listaContextos.replaceChildren(); // limpa as opções da vez anterior

    CONTEXTOS[emocao].forEach((texto) => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "contexto";
        botao.setAttribute("aria-pressed", "false");
        botao.textContent = texto;
        listaContextos.append(botao);
    });
}


/* --- 3. Navegação entre telas ------------------------------ */

function mostrarTela(id) {
    document.querySelectorAll(".tela").forEach((tela) => {
        tela.hidden = tela.id !== id;
    });

    window.scrollTo(0, 0);

    // Leva o foco ao título da nova tela, para quem usa
    // teclado ou leitor de tela saber que a tela mudou.
    document.querySelector("#" + id + " h1").focus();
}

botaoContinuar.addEventListener("click", () => {
    const emocao = emocaoPrincipal();
    etiquetaEmocao.textContent = NOMES_EMOCOES[emocao];
    etiquetaEmocao.dataset.emocao = emocao; // a cor da etiqueta vem no Passo 5c
    montarContextos(emocao);
    mostrarTela("tela-contexto");
});

// Voltar: as frases continuam marcadas. Trocar não é erro.
botaoVoltar.addEventListener("click", () => {
    mostrarTela("tela-frases");
});


/* --- início ------------------------------------------------ */

// Recupera as frases salvas, mantendo a ordem em que foram escolhidas.
selecionadas = recuperar()
    .map((texto) => frases.find((frase) => textoDa(frase) === texto))
    .filter(Boolean) // descarta textos que não existem mais na tela
    .slice(0, LIMITE);

frases.forEach((frase) => {
    frase.addEventListener("click", () => alternar(frase));
});

atualizar();
