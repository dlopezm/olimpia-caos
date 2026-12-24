import type { AvatarExpression } from "../../utils/avatar-utils";
import type { MatchResult } from "../../types/match";

// Editorial copy through 18 December. Keys are stable Sanity player IDs.
export const headlines2026: Record<string, { title: string; detail: string }> =
  {
    // Albert
    "fa246e82-5352-47fb-bdf3-d8795d0bf22e": {
      title: "Vas guanyar deu d’onze.",
      detail:
        "Cinc victòries seguides, una derrota per 11–12 i cinc victòries més.",
    },
    // Andreu
    "c286fa00-00df-4abf-a1c3-5ddd161a150e": {
      title: "No et vas perdre cap partit decidit per un gol.",
      detail:
        "Dels 46 partits de l’any, vuit es van decidir per la mínima. Hi eres en tots vuit: quatre victòries i quatre derrotes.",
    },
    // Capi
    "25f2d0f7-87c5-4cb1-b625-54e550732bcd": {
      title: "Dues derrotes. Després, sis victòries seguides.",
      detail: "D · D · V · V · V · V · V · V",
    },
    // Carlos
    "dd9eed33-a50b-45f3-8d84-a468141c0836": {
      title: "La meitat de les teves victòries van arribar contra en Marcos.",
      detail:
        "Us vau trobar tres vegades com a rivals i les vas guanyar totes tres: 13–11 al gener, 12–9 al febrer i 10–7 al novembre.",
    },
    // David Codony
    "5d2033ad-c9ef-4daa-a43b-a99f5ccf7396": {
      title:
        "Després de perdre el primer partit per un gol, en vas guanyar cinc de seguits.",
      detail:
        "Vas començar amb un 8–9 al febrer. Al 18 de desembre sumaves set victòries en onze partits.",
    },
    // David DF
    "f922c76d-7ac1-4d3e-9c3f-055c89fc6451": {
      title: "En Marc M era al teu costat en totes tres victòries.",
      detail:
        "El 12–11 del juliol en va ser la més ajustada. A l’altra banda, l’Albert encadenava cinc victòries i en David M, quatre.",
    },
    // David M
    "e6b900b3-2b39-44a9-b223-22f67e862029": {
      title: "Has jugat 44 dels 46 partits.",
      detail:
        "Vas ser al camp en cadascun dels primers 22, del 2 de gener al 29 de maig.",
    },
    // David Roger
    "d6cdf558-2370-47c3-a7f8-fd4ff49e0f26": {
      title: "Vas guanyar dos partits amb els mateixos tres companys.",
      detail:
        "L’Albert, en David M i l’Andreu eren amb tu tant al 13–8 del setembre com al 8–7 del desembre.",
    },
    // Dídac
    "7674a63a-f79e-4aee-946a-3ff16afcceed": {
      title:
        "Tres de les teves quatre victòries han arribat en els últims quatre partits.",
      detail:
        "Vas guanyar el 10–7 del novembre i, al desembre, el 5–3 i el 7–5.",
    },
    // Gerard
    "8dd92c87-bbdb-491b-869a-b3e4fb88172f": {
      title:
        "Amb en Roger V vau passar de quatre derrotes seguides a guanyar tot el juliol.",
      detail:
        "Vau perdre les primeres quatre vegades que vau compartir equip. Al juliol vau coincidir tres cops i els vau guanyar tots tres.",
    },
    // Hector
    "aaa95cd2-3d68-48cc-b1ae-ba56c92fe75c": {
      title: "Vas obrir i tancar l’any guanyant.",
      detail:
        "En el 9–7 del març, en David M i l’Andreu eren rivals. En l’11–7 del novembre, tots dos eren al teu costat.",
    },
    // Isaac
    "7d10c0d0-6b35-474e-82fc-6dd5af60f675": {
      title: "Quatre partits amb en David M i quatre contra ell.",
      detail:
        "Al seu costat vas guanyar tres de quatre. Com a rivals, els quatre partits van caure del seu cantó.",
    },
    // Lin
    "213e9fac-d5da-42b1-a09a-ae9b93ae4399": {
      title:
        "Nou companys diferents en quatre partits. En Marc M hi era sempre.",
      detail:
        "El primer que vau jugar junts, el 12–8 del juny, va completar la seva ratxa de nou victòries.",
    },
    // Marc M
    "371a9e18-b9bb-4989-bb15-fd9cc3e6f9b3": {
      title: "Nou victòries seguides amb nou alineacions diferents.",
      detail:
        "Vas compartir equip amb 14 companys de la plantilla durant la ratxa. Cap d’ells va jugar els nou partits amb tu.",
    },
    // Marcos
    "55133309-7c3a-43cf-a2d8-3cade9ad7f45": {
      title: "12 de les teves 15 victòries van ser amb l’Uri.",
      detail: "Vau compartir samarreta 20 vegades i en vau guanyar 12.",
    },
    // Nacho
    "1dbd1a1f-17f8-44cd-a671-34d0f0736024": {
      title:
        "Vas començar amb tres derrotes i vas arribar a encadenar vuit partits sense perdre.",
      detail: "Del 16 d’octubre a l’11 de desembre: set victòries i un empat.",
    },
    // NilV
    "27d030d0-4488-4f6b-893e-88c5e36560e1": {
      title: "Et vas estrenar amb la golejada de l’any.",
      detail:
        "La teva primera victòria va ser el 18–9 de l’agost. En les altres tres, hi ha un nom que es repeteix al teu equip: en Nacho.",
    },
    // Pau
    "dd4873e3-c9f4-4ce4-bd4c-af6fc2982ad8": {
      title: "Líder en victòries i en diferència de gols.",
      detail:
        "Has guanyat 24 partits. Amb tu al camp, els teus equips han marcat 364 gols i n’han rebut 311: +53, el millor balanç de la plantilla.",
    },
    // Roger V
    "d3c06fe8-02ec-4208-9b67-ec33a6c153b7": {
      title: "Dos 12–11 seguits. Una victòria amb cada samarreta.",
      detail:
        "En Gerard i en Capi també van canviar de color amb tu. Tots tres vau guanyar de clars el 17 de juliol i de foscos el dia 24.",
    },
    // Sergio
    "0555cbe0-50b4-434c-8c0c-a5046724189b": {
      title:
        "Amb en Pau vas guanyar 10 de 12 partits; en els altres 12, en vas guanyar 3.",
      detail: "En total, tretze victòries en vint-i-quatre aparicions.",
    },
    // Uri
    "810ce6bc-b789-4a7c-b3ed-c82be570a39c": {
      title: "Amb en Pau vau encadenar onze partits sense perdre.",
      detail:
        "Les primeres onze vegades que vau compartir equip vau sumar deu victòries i un empat. La primera derrota junts va arribar el 8 de maig.",
    },
  };
export const splitMatchIds = [
  "695f085f-421a-4b39-bef3-3077358b1b0d",
  "bae04835-083c-49b6-8be2-6bff7e9b7d6d",
  "61f6e78f-29d6-49af-95bc-68023755abce",
  "8e4eebc0-6d67-4062-9e67-7d8a0e5b0e5d",
  "f52d4ba5-323f-4796-868e-7c66edb619bf",
];

export function marcStreakMatches(games: MatchResult[], playerId: string) {
  return games.filter(
    (m) =>
      m.date >= "2026-04-17" &&
      m.date.slice(0, 10) <= "2026-06-19" &&
      [...m.localTeam, ...m.awayTeam].some((p) => p?._id === playerId),
  );
}

export function marcStreakExpression(win: number): AvatarExpression {
  if (win <= 2) return "neutral";
  if (win <= 4) return "slightSmile";
  if (win <= 7) return "smile";
  return "beaming";
}

export const pauId = "dd4873e3-c9f4-4ce4-bd4c-af6fc2982ad8";

export function pauWinningShirt(games: MatchResult[]) {
  let balance = 0;
  for (const match of games) {
    if (
      match.result === "white" &&
      match.localTeam.some((p) => p?._id === pauId)
    )
      balance++;
    if (match.result === "dark" && match.awayTeam.some((p) => p?._id === pauId))
      balance--;
  }
  return balance === 0 ? undefined : balance > 0 ? "light" : "dark";
}
