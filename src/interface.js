/**
 * Camada de Interface e Codificação — Simulador de Máquina de Turing (Sudoku 4×4)
 *
 * Responsabilidades:
 * - Codificar o tabuleiro 4×4 em 12 blocos (#L1..#L4#C1..#C4#Q1..#Q4) sem validar o Sudoku.
 * - Enviar comandos e entradas para o motor independente (MaquinaTuring em maquina-turing.js).
 * - Renderizar o estado devolvido pelo motor: fita, cabeçote, métricas, DI e tabela δ.
 */

(() => {
  "use strict";

  const SIMBOLOS_TABELA = ["1", "2", "3", "4", "#", "X", "B"];

  /**
   * Mapeamento único dos 12 blocos do tabuleiro 4×4.
   * Utilizado tanto para a codificação linear quanto para o destaque visual.
   */
  const BLOCOS_SUDOKU = [
    { nome: "Linha 1",     celulas: [[0, 0], [0, 1], [0, 2], [0, 3]] },
    { nome: "Linha 2",     celulas: [[1, 0], [1, 1], [1, 2], [1, 3]] },
    { nome: "Linha 3",     celulas: [[2, 0], [2, 1], [2, 2], [2, 3]] },
    { nome: "Linha 4",     celulas: [[3, 0], [3, 1], [3, 2], [3, 3]] },
    { nome: "Coluna 1",    celulas: [[0, 0], [1, 0], [2, 0], [3, 0]] },
    { nome: "Coluna 2",    celulas: [[0, 1], [1, 1], [2, 1], [3, 1]] },
    { nome: "Coluna 3",    celulas: [[0, 2], [1, 2], [2, 2], [3, 2]] },
    { nome: "Coluna 4",    celulas: [[0, 3], [1, 3], [2, 3], [3, 3]] },
    { nome: "Quadrante 1", celulas: [[0, 0], [0, 1], [1, 0], [1, 1]] },
    { nome: "Quadrante 2", celulas: [[0, 2], [0, 3], [1, 2], [1, 3]] },
    { nome: "Quadrante 3", celulas: [[2, 0], [2, 1], [3, 0], [3, 1]] },
    { nome: "Quadrante 4", celulas: [[2, 2], [2, 3], [3, 2], [3, 3]] }
  ];

  const PRESETS = {
    "sudoku-valido": {
      modo: "tabuleiro",
      matriz: [
        ["1", "2", "3", "4"],
        ["3", "4", "1", "2"],
        ["2", "1", "4", "3"],
        ["4", "3", "2", "1"]
      ]
    },
    "sudoku-erro-linha": {
      modo: "tabuleiro",
      matriz: [
        ["1", "2", "2", "4"],
        ["3", "4", "1", "2"],
        ["2", "1", "4", "3"],
        ["4", "3", "2", "1"]
      ]
    },
    "sudoku-erro-coluna": {
      modo: "tabuleiro",
      matriz: [
        ["1", "2", "3", "4"],
        ["1", "2", "3", "4"],
        ["2", "1", "4", "3"],
        ["4", "3", "2", "1"]
      ]
    },
    "sudoku-erro-quadrante": {
      modo: "tabuleiro",
      matriz: [
        ["1", "2", "3", "4"],
        ["2", "3", "4", "1"],
        ["3", "4", "1", "2"],
        ["4", "1", "2", "3"]
      ]
    },
    "fita-bloco-valido": {
      modo: "fita",
      cadeia: "#3142"
    },
    "fita-excedente": {
      modo: "fita",
      cadeia: "#12341"
    },
    "fita-delimitador-final": {
      modo: "fita",
      cadeia: "#1234#"
    },
    "fita-sem-inicio": {
      modo: "fita",
      cadeia: "1234"
    }
  };

  // Estado da interface (não contém regras da Máquina de Turing)
  const mt = new MaquinaTuring();
  let modoAtual = "tabuleiro";
  let modoEntradaCarregada = "tabuleiro";
  let ultimaCadeiaCarregada = "";
  let temporizador = null;
  let blocoAtual = 0; // 0..11 no modo tabuleiro, null no modo fita direta
  const celulasTabuleiro = [];
  const celulasTabelaDelta = {};

  // Referências DOM
  const elPreset = document.getElementById("seletor-preset");
  const elIndicadorBloco = document.getElementById("indicador-bloco");
  const elFitaViewport = document.getElementById("fita-viewport");
  const elFitaTrilha = document.getElementById("fita-trilha");

  const btnPasso = document.getElementById("btn-passo");
  const btnExecutar = document.getElementById("btn-executar");
  const btnExecutarTudo = document.getElementById("btn-executar-tudo");
  const btnResetar = document.getElementById("btn-resetar");
  const elVelocidade = document.getElementById("seletor-velocidade");

  const elBarraStatus = document.getElementById("barra-status");
  const elStatusEtiqueta = document.getElementById("status-etiqueta");
  const elStatusMensagem = document.getElementById("status-mensagem");
  const elAnuncioSr = document.getElementById("anuncio-sr");

  const abaTabuleiro = document.getElementById("aba-tabuleiro");
  const abaFita = document.getElementById("aba-fita");
  const painelTabuleiro = document.getElementById("painel-tabuleiro");
  const painelFita = document.getElementById("painel-fita");

  const elGradeSudoku = document.getElementById("grade-sudoku");
  const btnCarregarTabuleiro = document.getElementById("btn-carregar-tabuleiro");
  const elAvisoTabuleiro = document.getElementById("aviso-tabuleiro");

  const elInputFita = document.getElementById("input-fita-direta");
  const btnCarregarFita = document.getElementById("btn-carregar-fita");
  const elAvisoFita = document.getElementById("aviso-fita");

  const elInfoEstado = document.getElementById("info-estado");
  const elInfoSimbolo = document.getElementById("info-simbolo");
  const elInfoCabecote = document.getElementById("info-cabecote");
  const elInfoPassos = document.getElementById("info-passos");
  const elInfoTransicao = document.getElementById("info-transicao");
  const elInfoDi = document.getElementById("info-di");
  const elRotuloCadeia = document.getElementById("rotulo-cadeia");
  const elInfoCadeia = document.getElementById("info-cadeia");
  const elTabelaCorpo = document.getElementById("tabela-transicao-corpo");

  /* ------------------------------------------------------------------------
     Construção inicial de componentes (Tabuleiro 4×4 e Tabela δ)
     ------------------------------------------------------------------------ */

  function construirTabuleiro() {
    elGradeSudoku.innerHTML = "";
    for (let l = 0; l < 4; l++) {
      celulasTabuleiro[l] = [];
      for (let c = 0; c < 4; c++) {
        const input = document.createElement("input");
        input.type = "text";
        input.maxLength = 1;
        input.inputMode = "numeric";
        input.className = "celula-sudoku";
        input.setAttribute("aria-label", `Linha ${l + 1}, Coluna ${c + 1}`);
        input.dataset.linha = String(l);
        input.dataset.coluna = String(c);

        if (c === 1) input.classList.add("borda-quadrante-direita");
        if (l === 1) input.classList.add("borda-quadrante-inferior");
        if (c === 3) input.classList.add("sem-borda-direita");
        if (l === 3) input.classList.add("sem-borda-inferior");

        input.addEventListener("input", () => {
          elAvisoTabuleiro.hidden = false;
        });

        elGradeSudoku.appendChild(input);
        celulasTabuleiro[l][c] = input;
      }
    }
  }

  function construirTabelaTransicao() {
    elTabelaCorpo.innerHTML = "";
    const estadosOperacionais = Object.keys(TABELA_TRANSICAO);

    for (const estado of estadosOperacionais) {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = estado;
      tr.appendChild(th);

      celulasTabelaDelta[estado] = {};

      for (const simbolo of SIMBOLOS_TABELA) {
        const td = document.createElement("td");
        const regra = TABELA_TRANSICAO[estado]?.[simbolo];

        if (regra) {
          const [prox, esc, dir] = regra;
          td.textContent = `${prox}, ${esc}, ${dir}`;
          if (prox === ESTADO_REJEICAO) {
            td.classList.add("celula-rejeicao");
          }
        } else {
          td.textContent = "—";
        }

        celulasTabelaDelta[estado][simbolo] = td;
        tr.appendChild(td);
      }

      elTabelaCorpo.appendChild(tr);
    }
  }

  /* ------------------------------------------------------------------------
     Codificação do Tabuleiro 4×4 (sem validação de regras do Sudoku)
     ------------------------------------------------------------------------ */

  function preencherTabuleiro(matriz) {
    for (let l = 0; l < 4; l++) {
      for (let c = 0; c < 4; c++) {
        celulasTabuleiro[l][c].value = matriz[l][c] ?? "";
      }
    }
  }

  function lerMatrizTabuleiro() {
    return celulasTabuleiro.map((linha) => linha.map((input) => input.value.trim()));
  }

  function codificarTabuleiro(matriz) {
    return BLOCOS_SUDOKU.map((bloco) => {
      const simbolos = bloco.celulas.map(([l, c]) => {
        const valor = matriz[l][c];
        return /^[1-4]$/.test(valor) ? valor : "?";
      });
      return "#" + simbolos.join("");
    }).join("");
  }

  /* ------------------------------------------------------------------------
     Controle de Execução e Comunicação com o Motor
     ------------------------------------------------------------------------ */

  function pararExecucaoAutomatica() {
    if (temporizador !== null) {
      clearInterval(temporizador);
      temporizador = null;
      btnExecutar.textContent = "Executar";
    }
  }

  function anunciarStatus(texto) {
    elAnuncioSr.textContent = "";
    requestAnimationFrame(() => {
      elAnuncioSr.textContent = texto;
    });
  }

  function carregarEntrada(cadeia, origemModo) {
    pararExecucaoAutomatica();
    modoEntradaCarregada = origemModo;
    ultimaCadeiaCarregada = cadeia;

    const estado = mt.carregar(cadeia);

    if (origemModo === "tabuleiro") {
      blocoAtual = estado.status === "rejeitada" ? null : 0;
      elAvisoTabuleiro.hidden = true;
    } else {
      blocoAtual = null;
      elAvisoFita.hidden = true;
    }

    renderizar(estado);
    anunciarStatus(
      estado.status === "rejeitada"
        ? `Entrada rejeitada: ${estado.mensagem}`
        : `Entrada carregada com ${cadeia.length} símbolos.`
    );
  }

  function atualizarBlocoAposPasso(estado) {
    if (modoEntradaCarregada !== "tabuleiro" || blocoAtual === null) return;
    const t = estado.ultimaTransicao;
    if (t && t.estadoAnterior === "qc" && t.simboloLido === "#" && t.proximoEstado === "qb1") {
      blocoAtual = Math.min(blocoAtual + 1, BLOCOS_SUDOKU.length - 1);
    }
  }

  function sincronizarBlocoAposExecutarTudo(estado) {
    if (modoEntradaCarregada !== "tabuleiro") {
      blocoAtual = null;
      return;
    }

    if (estado.status === "aceita") {
      blocoAtual = BLOCOS_SUDOKU.length - 1;
      return;
    }

    if (estado.passos === 0) {
      blocoAtual = null;
      return;
    }

    // Em uma fita de 12 blocos de 4 células (#dddd), cada bloco concluído fica como #XXXX.
    // O primeiro bloco que não está completamente marcado corresponde ao bloco rejeitado.
    for (let b = 0; b < BLOCOS_SUDOKU.length; b++) {
      const inicio = b * 5 + 1;
      let todosMarcados = true;
      for (let i = 0; i < 4; i++) {
        if (estado.fita[inicio + i] !== "X") {
          todosMarcados = false;
          break;
        }
      }
      if (!todosMarcados) {
        blocoAtual = b;
        return;
      }
    }

    blocoAtual = BLOCOS_SUDOKU.length - 1;
  }

  function executarPasso() {
    if (mt.estaParada()) return;
    const estado = mt.passo();
    atualizarBlocoAposPasso(estado);
    renderizar(estado);

    if (mt.estaParada()) {
      pararExecucaoAutomatica();
      anunciarStatus(estado.mensagem);
    }
  }

  function alternarExecucaoAutomatica() {
    if (temporizador !== null) {
      pararExecucaoAutomatica();
      atualizarControles(mt.obterEstado());
      anunciarStatus("Execução pausada.");
      return;
    }

    if (mt.estaParada()) return;

    const intervalo = Number(elVelocidade.value) || 160;
    btnExecutar.textContent = "Pausar";
    temporizador = setInterval(executarPasso, intervalo);
    atualizarControles(mt.obterEstado());
  }

  function executarTudo() {
    pararExecucaoAutomatica();
    if (mt.estaParada()) return;

    const estado = mt.executarTudo();
    sincronizarBlocoAposExecutarTudo(estado);
    renderizar(estado);
    anunciarStatus(estado.mensagem);
  }

  function resetar() {
    carregarEntrada(ultimaCadeiaCarregada, modoEntradaCarregada);
    anunciarStatus("Simulação reiniciada.");
  }

  /* ------------------------------------------------------------------------
     Renderização
     ------------------------------------------------------------------------ */

  function renderizar(estado) {
    renderizarFita(estado);
    renderizarIndicadorBloco(estado);
    renderizarStatus(estado);
    renderizarInspecao(estado);
    renderizarDestaqueTabuleiro(estado);
    renderizarTabelaDelta(estado);
    atualizarControles(estado);
  }

  function renderizarFita(estado) {
    elFitaTrilha.innerHTML = "";
    const fragmento = document.createDocumentFragment();

    estado.fita.forEach((simbolo, indice) => {
      const celula = document.createElement("div");
      celula.className = "fita-celula";

      if (simbolo === "#") celula.classList.add("delimitador");
      else if (simbolo === "X") celula.classList.add("marcado");
      else if (simbolo === SIMBOLO_BRANCO) celula.classList.add("branco");

      if (indice === estado.cabecote) celula.classList.add("ativa");

      const marcador = document.createElement("span");
      marcador.className = "fita-marcador";
      marcador.setAttribute("aria-hidden", "true");
      marcador.textContent = "▼";

      const box = document.createElement("span");
      box.className = "fita-box";
      box.textContent = simbolo;

      const idx = document.createElement("span");
      idx.className = "fita-indice";
      idx.textContent = String(indice);

      celula.append(marcador, box, idx);
      fragmento.appendChild(celula);
    });

    elFitaTrilha.appendChild(fragmento);

    // Mantém o cabeçote centralizado apenas na rolagem horizontal da fita
    const celulaAtiva = elFitaTrilha.children[estado.cabecote];
    if (celulaAtiva) {
      const alvo =
        celulaAtiva.offsetLeft -
        elFitaViewport.clientWidth / 2 +
        celulaAtiva.offsetWidth / 2;
      elFitaViewport.scrollLeft = Math.max(0, alvo);
    }
  }

  function renderizarIndicadorBloco(estado) {
    if (modoEntradaCarregada !== "tabuleiro") {
      elIndicadorBloco.textContent = "Modo: fita direta";
      return;
    }

    if (estado.status === "aceita") {
      elIndicadorBloco.textContent = "12/12 blocos validados";
      return;
    }

    if (blocoAtual === null) {
      elIndicadorBloco.textContent = "Entrada fora de Σ";
      return;
    }

    const bloco = BLOCOS_SUDOKU[blocoAtual];
    elIndicadorBloco.textContent = `Bloco ${blocoAtual + 1}/12 · ${bloco.nome}`;
  }

  function renderizarStatus(estado) {
    elBarraStatus.className = "barra-status";

    if (estado.status === "aceita") {
      elBarraStatus.classList.add("status-aceita");
      elStatusEtiqueta.textContent = "Aceita (qa)";
    } else if (estado.status === "rejeitada") {
      elBarraStatus.classList.add("status-rejeitada");
      elStatusEtiqueta.textContent = "Rejeitada (qr)";
    } else {
      elBarraStatus.classList.add("status-executando");
      elStatusEtiqueta.textContent = estado.passos === 0 ? "Pronta" : "Executando";
    }

    elStatusMensagem.textContent = estado.mensagem;
  }

  function renderizarInspecao(estado) {
    elInfoEstado.textContent = estado.estadoAtual;
    elInfoSimbolo.textContent = estado.simboloAtual;
    elInfoCabecote.textContent = String(estado.cabecote);
    elInfoPassos.textContent = String(estado.passos);

    if (estado.ultimaTransicao) {
      const { estadoAnterior, simboloLido, proximoEstado, simboloEscrito, direcao } =
        estado.ultimaTransicao;
      elInfoTransicao.textContent =
        `δ(${estadoAnterior}, ${simboloLido}) = (${proximoEstado}, ${simboloEscrito}, ${direcao})`;
    } else {
      elInfoTransicao.textContent = "—";
    }

    // Renderiza Descrição Instantânea destacando [estado] sem usar innerHTML com entrada bruta
    elInfoDi.innerHTML = "";
    const esquerda = estado.fita.slice(0, estado.cabecote).join("");
    const direita = estado.fita.slice(estado.cabecote).join("");
    const spanEstado = document.createElement("span");
    spanEstado.className = "di-estado";
    spanEstado.textContent = `[${estado.estadoAtual}]`;
    elInfoDi.append(
      document.createTextNode(esquerda),
      spanEstado,
      document.createTextNode(direita)
    );

    const tamanho = ultimaCadeiaCarregada.length;
    elRotuloCadeia.textContent = `Cadeia carregada na fita (${tamanho} ${tamanho === 1 ? "símbolo" : "símbolos"})`;
    elInfoCadeia.textContent = tamanho > 0 ? ultimaCadeiaCarregada : "ε (cadeia vazia)";
  }

  function renderizarDestaqueTabuleiro(estado) {
    for (let l = 0; l < 4; l++) {
      for (let c = 0; c < 4; c++) {
        celulasTabuleiro[l][c].classList.remove(
          "bloco-em-analise",
          "bloco-aceito",
          "bloco-rejeitado"
        );
      }
    }

    if (modoEntradaCarregada !== "tabuleiro") return;

    if (estado.status === "aceita") {
      for (let l = 0; l < 4; l++) {
        for (let c = 0; c < 4; c++) {
          celulasTabuleiro[l][c].classList.add("bloco-aceito");
        }
      }
      return;
    }

    if (blocoAtual === null) return;

    const classeDestaque =
      estado.status === "rejeitada" ? "bloco-rejeitado" : "bloco-em-analise";

    for (const [l, c] of BLOCOS_SUDOKU[blocoAtual].celulas) {
      celulasTabuleiro[l][c].classList.add(classeDestaque);
    }
  }

  function renderizarTabelaDelta(estado) {
    for (const mapaEstado of Object.values(celulasTabelaDelta)) {
      for (const td of Object.values(mapaEstado)) {
        td.classList.remove("transicao-ultima", "transicao-proxima");
      }
    }

    if (estado.ultimaTransicao) {
      const { estadoAnterior, simboloLido } = estado.ultimaTransicao;
      const tdUltima = celulasTabelaDelta[estadoAnterior]?.[simboloLido];
      if (tdUltima) tdUltima.classList.add("transicao-ultima");
    }

    if (!mt.estaParada()) {
      const tdProxima = celulasTabelaDelta[estado.estadoAtual]?.[estado.simboloAtual];
      if (tdProxima) tdProxima.classList.add("transicao-proxima");
    }
  }

  function atualizarControles(estado) {
    const parada = estado.status === "aceita" || estado.status === "rejeitada" || estado.status === "limite_excedido";
    const rodando = temporizador !== null;

    btnPasso.disabled = parada || rodando;
    btnExecutar.disabled = parada;
    btnExecutarTudo.disabled = parada;
    btnExecutar.textContent = rodando ? "Pausar" : "Executar";
  }

  /* ------------------------------------------------------------------------
     Alternância de Abas e Presets
     ------------------------------------------------------------------------ */

  function definirModoEntrada(modo) {
    modoAtual = modo;
    const isTabuleiro = modo === "tabuleiro";

    abaTabuleiro.classList.toggle("ativa", isTabuleiro);
    abaTabuleiro.setAttribute("aria-selected", String(isTabuleiro));
    abaFita.classList.toggle("ativa", !isTabuleiro);
    abaFita.setAttribute("aria-selected", String(!isTabuleiro));

    painelTabuleiro.hidden = !isTabuleiro;
    painelFita.hidden = isTabuleiro;
  }

  function aplicarPreset(chave) {
    const preset = PRESETS[chave];
    if (!preset) return;

    definirModoEntrada(preset.modo);

    if (preset.modo === "tabuleiro") {
      preencherTabuleiro(preset.matriz);
      const cadeia = codificarTabuleiro(preset.matriz);
      carregarEntrada(cadeia, "tabuleiro");
    } else {
      elInputFita.value = preset.cadeia;
      carregarEntrada(preset.cadeia, "fita");
    }
  }

  /* ------------------------------------------------------------------------
     Eventos e Inicialização
     ------------------------------------------------------------------------ */

  function registrarEventos() {
    btnPasso.addEventListener("click", executarPasso);
    btnExecutar.addEventListener("click", alternarExecucaoAutomatica);
    btnExecutarTudo.addEventListener("click", executarTudo);
    btnResetar.addEventListener("click", resetar);

    elVelocidade.addEventListener("change", () => {
      if (temporizador !== null) {
        clearInterval(temporizador);
        const intervalo = Number(elVelocidade.value) || 160;
        temporizador = setInterval(executarPasso, intervalo);
      }
    });

    elPreset.addEventListener("change", () => {
      aplicarPreset(elPreset.value);
    });

    abaTabuleiro.addEventListener("click", () => definirModoEntrada("tabuleiro"));
    abaFita.addEventListener("click", () => definirModoEntrada("fita"));

    btnCarregarTabuleiro.addEventListener("click", () => {
      const cadeia = codificarTabuleiro(lerMatrizTabuleiro());
      carregarEntrada(cadeia, "tabuleiro");
    });

    btnCarregarFita.addEventListener("click", () => {
      carregarEntrada(elInputFita.value, "fita");
    });

    elInputFita.addEventListener("input", () => {
      elAvisoFita.hidden = false;
    });

    elInputFita.addEventListener("keydown", (evento) => {
      if (evento.key === "Enter") {
        carregarEntrada(elInputFita.value, "fita");
      }
    });
  }

  function inicializar() {
    construirTabuleiro();
    construirTabelaTransicao();
    registrarEventos();
    aplicarPreset("sudoku-valido");
  }

  inicializar();
})();

