# Portifa

Site do portfólio. A página de cima (nome, frase, botão, pontos) fica em `content/site.json`. O email do botão é o campo `email`. O texto do tooltip de cada ponto é o campo `tooltip`.

Cada pasta com `page.json` vira uma página na árvore da esquerda. Pastas dentro de pastas viram subpáginas.

## Destaque (card)

Em `content/work/selection-2026/`, copie uma pasta numerada (`01`, `02`…). Dentro dela, `card.json`:

```json
{
  "title": "Nome do trabalho",
  "text": "Uma linha sobre ele",
  "link": "https://exemplo.com",
  "image": "cover.png",
  "order": 1
}
```

`image` é o arquivo de imagem na mesma pasta. `link` pode ficar vazio.

## Texto ou case longo

Crie uma pasta, por exemplo `content/work/nome-do-case/`, com:

- `page.json`: `{ "title": "Nome do case", "type": "page", "order": 3 }`
- `body.md`: o texto. Um parágrafo por bloco, separado por uma linha em branco.

## Quadrinho ou artwork

A pasta `comics` (e `artwork`) mostra miniaturas. Para cada peça, crie uma subpasta com:

- `page.json`: `{ "title": "Título", "type": "image", "text": "Descrição curta", "thumb": "thumb.png", "full": "full.png" }`
- `thumb.png`: a miniatura
- `full.png`: a imagem inteira

Clicar na miniatura ou no nome na árvore abre a imagem.

Depois de editar, faça commit e push. O GitHub publica sozinho. Para ver na sua máquina antes: `python3 build.py` e abra a pasta `_site`.
