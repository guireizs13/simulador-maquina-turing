\# Casos de Teste — Máquina de Turing (Verificador de Sudoku 4×4)



Este documento registra os testes computacionais executados sobre o motor determinístico `src/maquina-turing.js` de forma independente da interface gráfica, validando tanto tabuleiros completos de Sudoku 4×4 (codificados em 12 blocos de 60 símbolos) quanto cadeias de borda da linguagem formal:



$$L = (\\{\\#\\} \\cdot P)^+$$



onde $P$ é o conjunto das $4! = 24$ permutações dos símbolos $\\{1, 2, 3, 4\\}$.



\## Como reproduzir os testes



A partir da raiz do repositório, execute (requer apenas Node.js, sem bibliotecas externas):



```bash

node tests/executar-testes.js

