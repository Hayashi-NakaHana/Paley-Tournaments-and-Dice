# The smallest Paley tournament with Schütte’s property S₇

[Read the English preprint](main.pdf) · [LaTeX source](main.tex) · [Bibliography](references.bib)

## Typesetting

Use LuaLaTeX, BibTeX and a TeX distribution with Libertinus Serif, Libertinus Sans and the OpenType Euler Math package. From this directory run

~~~sh
lualatex main.tex
bibtex main
lualatex main.tex
lualatex main.tex
~~~

## Evidence

The manuscript uses the repository's source and data files. The appendix gives the commands for the smaller fields, the block index, the dice and the full positive replay. The manuscript source alone does not contain the computational data.

For this draft the smaller fields, the block index, the dice and the two balancing columns were checked. The positive result relies on the existing exhaustive run. A block-index check alone cannot establish that result. The paper has not undergone independent review or formal verification.
