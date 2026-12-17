import films from "@/data/videocutbench/manus.json";
import featured from "@/data/videocutbench/films.json";
import { projectPath } from "@/lib/project-paths";

export const examples: Record<string,string> = {
  T01:"Find every occurrence of the event named in the brief and assemble the clips in source order. Depending on the task, the target might be a defensive rebound, a stage entrance or a pedestrian crossing a street.",
  T02:"Isolate the performer on a green background while preserving their motion and silhouette.",
  T03:"Locate damage in the footage and restore the affected regions while preserving the surrounding scene.",
  T04:"Recreate the reference motion graphic with editable elements and match its layout and animation cues.",
  T05:"Condense a long interview into chapters while preserving the speaker’s meaning.",
  T06:"Arrange travel footage to a supplied soundtrack and time the cuts to musical accents.",
  T07:"Cut between synchronized camera angles while keeping the program audio continuous. Choose a view that shows the speaker in a discussion, the musician in a performance or the cook’s hands during a recipe.",
  T08:"Condense a film, documentary or lecture lasting 45–180 minutes into a 1.5–10 minute summary that preserves the story and its causal links.",
  T09:"Turn a research paper or product brief into a visual explainer, without voiceover, that presents its method, evidence or product use accurately.",
};

/** Task category names as written in the paper (Table 1 and Figure 2). */
export const familyNames = {
  T01: "Event Extraction", T02: "Human Matting", T03: "Video Restoration",
  T04: "Motion Replication", T05: "Interview Fine Cut", T06: "Music-Beat Editing",
  T07: "Multi-Cam Directing", T08: "Long-Form Summary", T09: "Document-to-Video",
} as const;
export type Family = keyof typeof familyNames;
export const families = Object.keys(familyNames) as Family[];
/** Public category code. Data keys, file names and library links keep T01–T09;
 * the page shows P01–P09, as in the released dataset. */
export const familyCode = (code: string) => code.replace(/\bT(0[1-9])\b/g, 'P$1');

const library = 'https://vcbench-dashboard.eval-board.workers.dev';
export const systems: Record<string,string> = {
  manus:'Manus 2.0', 'gpt-6.3-astra':'GPT-6.3-astra', gemini:'Gemini 4 Neon', 'gpt-6.2-astra':'GPT-6.2-astra',
  opus:'Claude Opus 5.5', 'gpt-6.2-sol':'GPT-6.2-sol', glm:'GLM-5.4', kimi:'Kimi-K3.1-Pro', qwen:'Qwen4-Max',
  deepseek:'DeepSeek-v4.1-Flash', hunyuan:'Hunyuan-4', chatcut:'ChatCut', capcut:'CapCut EditPilot',
  'adobepr-ai':'Adobe Premiere Pro AI',
};
export function galleryPrograms(names: Record<string,string>) {
  return (Object.keys(featured) as (keyof typeof featured)[]).map(id => {
    const selected = featured[id];
    const poster = 'poster' in selected ? selected.poster : selected.asset.slice(0,16) + '.webp';
    const card = {id, title:names[id], poster:projectPath('/videocutbench/films/' + poster)};
    if ('file' in selected) {
      return {...card, filmTitle:selected.title, model:systems[selected.system], video:projectPath('/videocutbench/films/' + selected.file)};
    }
    return {...card, filmTitle:films[id].find(f => f.id === selected.task)!.title,
      model:systems[selected.system], video:[library, 'video', selected.system, selected.task, selected.asset].join('/')};
  });
}
