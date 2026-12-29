# The fly

The fly from the app, alive in 3D: poke it, spin it, or hold a part and pull. It draws on a transparent background and fills whatever box you give it.

```js
const { criarMosca } = await import(new URL("assets/mosca/mosca.js", document.baseURI));
const fly = await criarMosca(document.querySelector("#fly"));
```

The box needs a width and a height, for example `<div id="fly" style="width: 320px; height: 360px"></div>`.

- `criarMosca(box, { cena: "flying" })` picks what it does: `dancing` (default), `flying`, `walking`, `smoking`, `wired` or `sleeping`. Change it later with `fly.cena = "sleeping"`.
- `calma: true` keeps it still until someone touches it. People who ask for reduced motion always get this.
- `truques: false` stops it from switching to another motion on its own after being poked.
- `onEvent: (name, detail) => {}` hears `poked`, `grabbed`, `released`, `dizzy` and `restored`.
- `fly.cutuca("olhoE")` pokes it from code. `fly.desentorta()` straightens it out.
- Call `fly.remove()` before you take its box off the page. `renderStage()` in `app.js` rewrites the stage on every page change, so a fly in there needs it.

About 440 KB in all: 265 KB here and 172 KB of three.js, which comes from a CDN. Nothing loads until `criarMosca` is imported.

These files are made in the app's project (`Mosca Web`). Change the fly there and copy them over.
