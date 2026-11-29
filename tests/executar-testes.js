"use strict";

const { MaquinaTuring } = require("../src/maquina-turing.js");

const BLOCOS_SUDOKU = [
  [[0, 0], [0, 1], [0, 2], [0, 3]], // L1
  [[1, 0], [1, 1], [1, 2], [1, 3]], // L2
  [[2, 0], [2, 1], [2, 2], [2, 3]], // L3
  [[3, 0], [3, 1], [3, 2], [3, 3]], // L4
  [[0, 0], [1, 0], [2, 0], [3, 0]], // C1
  [[0, 1], [1, 1], [2, 1], [3, 1]], // C2
  [[0, 2], [1, 2], [2, 2], [3, 2]], // C3
  [[0, 3], [1, 3], [2, 3], [3, 3]], // C4
  [[0, 0], [0, 1], [1, 0], [1, 1]], // Q1
  [[0, 2], [0, 3], [1, 2], [1, 3]], // Q2
  [[2, 0], [2, 1], [3, 0], [3, 1]], // Q3
  [[2, 2], [2, 3], [3, 2], [3, 3]]  // Q4
];

function codificarMatriz(matriz) {
  return BLOCOS_SUDOKU.map((celulas) => {
    const simbolos = celulas.map(([l, c]) => {
      const v = String(matriz[l][c] ?? "").trim();
      return /^[1-4]$/.test(v) ? v : "?";
    });
    return "#" + simbolos.join("");
  }).join("");
}

const CASOS_DOCUMENTADOS = [
  {
    id: "CT-01",
    descricao: "Sudoku 4×4 válido (todos os 12 blocos)",
    entrada: codificarMatriz([
      ["1", "2", "3", "4"],
      ["3", "4", "1", "2"],
      ["2", "1", "4", "3"],
      ["4", "3", "2", "1"]
    ]),
    esperadoStatus: "aceita",
    esperadoEstado: "qa",
    esperadoPassos: 301
  },
  {
    id: "CT-02",
    descricao: "Erro em linha (rejeição no Bloco 1 · Linha 1)",
    entrada: codificarMatriz([
      ["1", "2", "2", "4"],
      ["3", "4", "1", "2"],
      ["2", "1", "4", "3"],
      ["4", "3", "2", "1"]
    ]),
    esperadoStatus: "rejeitada",
    esperadoEstado: "qr",
    esperadoPassos: 12,
    esperadoOrigemRejeicao: "qb3"
  },
  {
    id: "CT-03",
    descricao: "Erro em coluna (linhas válidas · rejeição no Bloco 5 · Coluna 1)",
    entrada: codificarMatriz([
      ["1", "2", "3", "4"],
      ["1", "2", "3", "4"],
      ["2", "1", "4", "3"],
      ["4", "3", "2", "1"]
    ]),
    esperadoStatus: "rejeitada",
    esperadoEstado: "qr",
    esperadoPassos: 114,
    esperadoOrigemRejeicao: "qb3"
  },
  {
    id: "CT-04",
    descricao: "Erro em quadrante (linhas e colunas válidas · rejeição no Bloco 9 · Q1)",
    entrada: codificarMatriz([
      ["1", "2", "3", "4"],
      ["2", "3", "4", "1"],
      ["3", "4", "1", "2"],
      ["4", "1", "2", "3"]
    ]),
    esperadoStatus: "rejeitada",
    esperadoEstado: "qr",
    esperadoPassos: 220,
    esperadoOrigemRejeicao: "qb4"
  },
  {
    id: "CT-05",
    descricao: "Tabuleiro com célula vazia (codificada como '?' fora de Σ)",
    entrada: codificarMatriz([
      ["", "2", "3", "4"],
      ["3", "4", "1", "2"],
      ["2", "1", "4", "3"],
      ["4", "3", "2", "1"]
    ]),
    esperadoStatus: "rejeitada",
    esperadoEstado: "qr",
    esperadoPassos: 0
  },

  {
    id: "CT-06",
    descricao: "Bloco único válido fora de ordem (#3142)",
    entrada: "#3142",
    esperadoStatus: "aceita",
    esperadoEstado: "qa",
    esperadoPassos: 26
  },
  {
    id: "CT-07",
    descricao: "Dois blocos válidos consecutivos (#1234#4321)",
    entrada: "#1234#4321",
    esperadoStatus: "aceita",
    esperadoEstado: "qa",
    esperadoPassos: 51
  },
  {
    id: "CT-08",
    descricao: "Bloco com dígito excedente (#12341 · rejeição na conferência qc)",
    entrada: "#12341",
    esperadoStatus: "rejeitada",
    esperadoEstado: "qr",
    esperadoPassos: 26,
    esperadoOrigemRejeicao: "qc"
  },
  {
    id: "CT-09",
    descricao: "Bloco incompleto sem o dígito 4 (#123)",
    entrada: "#123",
    esperadoStatus: "rejeitada",
    esperadoEstado: "qr",
    esperadoPassos: 17,
    esperadoOrigemRejeicao: "qb4"
  },
  {
    id: "CT-10",
    descricao: "Delimitador final proibido (#1234#)",
    entrada: "#1234#",
    esperadoStatus: "rejeitada",
    esperadoEstado: "qr",
    esperadoPassos: 27,
    esperadoOrigemRejeicao: "qb1"
  },
  {
    id: "CT-11",
    descricao: "Delimitador duplo / bloco vazio (#1234##3412)",
    entrada: "#1234##3412",
    esperadoStatus: "rejeitada",
    esperadoEstado: "qr",
    esperadoPassos: 27,
    esperadoOrigemRejeicao: "qb1"
  },
  {
    id: "CT-12",
    descricao: "Ausência de delimitador inicial (1234)",
    entrada: "1234",
    esperadoStatus: "rejeitada",
    esperadoEstado: "qr",
    esperadoPassos: 1,
    esperadoOrigemRejeicao: "q0"
  },
  {
    id: "CT-13",
    descricao: "Cadeia vazia ε",
    entrada: "",
    esperadoStatus: "rejeitada",
    esperadoEstado: "qr",
    esperadoPassos: 1,
    esperadoOrigemRejeicao: "q0"
  },
  {
    id: "CT-14",
    descricao: "Símbolo auxiliar X injetado na entrada (#1234X · fora de Σ)",
    entrada: "#1234X",
    esperadoStatus: "rejeitada",
    esperadoEstado: "qr",
    esperadoPassos: 0
  },
  {
    id: "CT-15",
    descricao: "Dígito fora do alfabeto de entrada (#1235 · fora de Σ)",
    entrada: "#1235",
    esperadoStatus: "rejeitada",
    esperadoEstado: "qr",
    esperadoPassos: 0
  }
];

function executarCasosDocumentados() {
  console.log("=== 1. CASOS DOCUMENTADOS (CT-01 a CT-15) ===\n");
  let falhas = 0;

  for (const caso of CASOS_DOCUMENTADOS) {
    const res = new MaquinaTuring(caso.entrada).executarTudo();
    const origemOk =
      !caso.esperadoOrigemRejeicao ||
      (res.ultimaTransicao && res.ultimaTransicao.estadoAnterior === caso.esperadoOrigemRejeicao);

    const passou =
      res.status === caso.esperadoStatus &&
      res.estadoAtual === caso.esperadoEstado &&
      res.passos === caso.esperadoPassos &&
      origemOk;

    if (!passou) falhas++;

    const transicaoTexto = res.ultimaTransicao
      ? `δ(${res.ultimaTransicao.estadoAnterior}, ${res.ultimaTransicao.simboloLido}) = (${res.ultimaTransicao.proximoEstado}, ${res.ultimaTransicao.simboloEscrito}, ${res.ultimaTransicao.direcao})`
      : "rejeição prévia (fora de Σ)";

    console.log(
      `[${passou ? "OK" : "ERRO"}] ${caso.id} | ${res.status.padEnd(9)} | ${String(res.passos).padStart(3)} passos | ${caso.descricao}`
    );
    if (!passou) {
      console.log(
        `       Esperado: ${caso.esperadoStatus} (${caso.esperadoEstado}, ${caso.esperadoPassos} passos)`
      );
      console.log(
        `       Obtido:   ${res.status} (${res.estadoAtual}, ${res.passos} passos) · ${transicaoTexto}`
      );
    }
  }

  return falhas;
}

function executarTesteExaustivoBlocos() {
  console.log("\n=== 2. VERIFICAÇÃO EXAUSTIVA DE BLOCOS DE 4 DÍGITOS (4^4 = 256) ===\n");
  const digitos = ["1", "2", "3", "4"];
  let aceitas = 0;
  let rejeitadas = 0;
  let falhas = 0;

  for (const a of digitos) {
    for (const b of digitos) {
      for (const c of digitos) {
        for (const d of digitos) {
          const bloco = `${a}${b}${c}${d}`;
          const ehPermutacaoValida = new Set([a, b, c, d]).size === 4;
          const res = new MaquinaTuring(`#${bloco}`).executarTudo();

          if (ehPermutacaoValida) {
            if (res.status === "aceita" && res.estadoAtual === "qa" && res.passos === 26) {
              aceitas++;
            } else {
              falhas++;
              console.log(`[ERRO] Permutação válida #${bloco} falhou:`, res.status, res.passos);
            }
          } else {
            if (res.status === "rejeitada" && res.estadoAtual === "qr") {
              rejeitadas++;
            } else {
              falhas++;
              console.log(`[ERRO] Bloco inválido #${bloco} foi aceito indevidamente!`);
            }
          }
        }
      }
    }
  }

  console.log(`Permutações válidas aceitas em 26 passos: ${aceitas}/24`);
  console.log(`Combinações inválidas rejeitadas:         ${rejeitadas}/232`);
  return falhas;
}

const falhasDoc = executarCasosDocumentados();
const falhasExaustivas = executarTesteExaustivoBlocos();
const totalFalhas = falhasDoc + falhasExaustivas;

console.log("\n=============================================");
if (totalFalhas === 0) {
  console.log("SUCESSO: Todos os 15 casos documentados e os 256 testes exaustivos passaram.");
  process.exit(0);
} else {
  console.log(`FALHA: ${totalFalhas} verificação(ões) apresentaram divergência.`);
  process.exit(1);
}