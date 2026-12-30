import type { AvatarExpression } from "../../utils/avatar-utils";
import type { MatchResult } from "../../types/match";

export const seasonFinal2026 = true;

// Editorial copy through 30 December. Keys are stable Sanity player IDs.
export const headlines2026: Record<string, { title: string; detail: string }> =
  {
    // Albert
    "fa246e82-5352-47fb-bdf3-d8795d0bf22e": {
      title: "Cinc golejades. Cinc victòries.",
      detail:
        "Tots cinc partits decidits per cinc gols o més van acabar amb tu a l’equip guanyador.",
    },
    // Andreu
    "c286fa00-00df-4abf-a1c3-5ddd161a150e": {
      title: "Amb en Capi, cinc partits i cinc victòries.",
      detail:
        "Sou la parella que més vegades va compartir equip sense cedir cap punt. Vau guanyar junts tant de clars com de foscos.",
    },
    // Capi
    "25f2d0f7-87c5-4cb1-b625-54e550732bcd": {
      title:
        "Vas perdre els dos primers. Després en vas guanyar sis de seguits.",
      detail:
        "Amb tu al camp, el teu equip va marcar 104 gols en nou partits: 11,6 per partit, la millor mitjana entre els jugadors amb més de 2 partits.",
    },
    // Carlos
    "dd9eed33-a50b-45f3-8d84-a468141c0836": {
      title: "Cada cop que vas guanyar, el teu equip va arribar als deu gols.",
      detail:
        "En les teves sis victòries vau marcar 13, 12, 10, 11, 12 i 10 gols.",
    },
    // David Codony
    "5d2033ad-c9ef-4daa-a43b-a99f5ccf7396": {
      title: "Onze partits i cap empat. O guanyaves o perdies.",
      detail:
        "Set victòries i quatre derrotes. Ningú més va jugar tants partits sense empatar-ne cap.",
    },
    // David DF
    "f922c76d-7ac1-4d3e-9c3f-055c89fc6451": {
      title: "Set partits. En David M, sempre a l’altre equip.",
      detail:
        "Després de set duels, vau quedar ben igualats: tres victòries cadascun i un empat.",
    },
    // David M
    "e6b900b3-2b39-44a9-b223-22f67e862029": {
      title: "Has jugat 46 dels 48 partits.",
      detail: "Eres al camp en 816 dels 855 gols de l’any.",
    },
    // David Roger
    "d6cdf558-2370-47c3-a7f8-fd4ff49e0f26": {
      title: "2,25 punts per partit. Ningú més hi arriba.",
      detail:
        "En quatre partits vas sumar 9 punts i el teu equip va rebre 7,5 gols per partit: la millor mitjana en totes dues categories entre els jugadors amb més de 2 partits.",
    },
    // Dídac
    "7674a63a-f79e-4aee-946a-3ff16afcceed": {
      title: "Dos dies que vas aturar una ratxa de vuit.",
      detail:
        "El 7–7 d’abril va posar fi a vuit victòries seguides de l’Uri. Al desembre, el teu 7–5 va ser la primera derrota d’en Nacho després de vuit partits invicte.",
    },
    // Gerard
    "8dd92c87-bbdb-491b-869a-b3e4fb88172f": {
      title:
        "Quan el partit es decidia per un gol, en guanyaves dos de cada tres.",
      detail:
        "Quatre victòries en sis partits ajustats. En la resta, cinc en vint.",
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
      title: "Vas viure les dues ratxes més llargues de l’any.",
      detail:
        "Nou victòries seguides de l’abril al juny i sis derrotes seguides entre el novembre i el desembre.",
    },
    // Marcos
    "55133309-7c3a-43cf-a2d8-3cade9ad7f45": {
      title: "Només et vas perdre un partit amb vint gols o més: l’últim.",
      detail:
        "Havies jugat els primers vint. El 8–16 de l’últim dia va ser el vint-i-unè.",
    },
    // Nacho
    "1dbd1a1f-17f8-44cd-a671-34d0f0736024": {
      title:
        "Vas començar amb tres derrotes i vas arribar a encadenar vuit partits sense perdre.",
      detail: "Del 16 d’octubre a l’11 de desembre: set victòries i un empat.",
    },
    // NilV
    "27d030d0-4488-4f6b-893e-88c5e36560e1": {
      title: "Quan guanyaves, guanyaves per tres gols o més.",
      detail: "La primera victòria, un 18–9.",
    },
    // Pau
    "dd4873e3-c9f4-4ce4-bd4c-af6fc2982ad8": {
      title: "Ets l’únic que ha guanyat un partit cada mes de l’any.",
      detail:
        "Líder en victòries i en diferència de gols: 25 partits guanyats i un balanç de +57.",
    },
    // Roger V
    "d3c06fe8-02ec-4208-9b67-ec33a6c153b7": {
      title: "Dos 12–11 seguits. Una victòria amb cada samarreta.",
      detail:
        "En Gerard i en Capi també van canviar de color amb tu. Tots tres vau guanyar de clars el 17 de juliol i de foscos el dia 24.",
    },
    // Sergio
    "0555cbe0-50b4-434c-8c0c-a5046724189b": {
      title: "Amb en Pau vas guanyar 10 de 12 partits; sense ell, 3 de 13.",
      detail: "En total, tretze victòries en vint-i-cinc aparicions.",
    },
    // Sergio Roger
    "41ee7cf9-13f5-405b-b16f-f027f9072df5": {
      title: "La primera victòria, a l’últim partit.",
      detail:
        "Amb el 8–16 final vas deixar el teu balanç de gols exactament igualat: 38 a favor i 38 en contra.",
    },
    // Uri
    "810ce6bc-b789-4a7c-b3ed-c82be570a39c": {
      title: "23 victòries. Totes en divendres.",
      detail: "Vas jugar sis partits fora de divendres. No en vas guanyar cap.",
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
