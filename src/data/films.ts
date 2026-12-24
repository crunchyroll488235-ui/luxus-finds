/** Product films. The words here are also shown on the product page beside the player. */
const uploaded = "2026-12-24";
const film = (id: string, name: string, description: string, seconds: number) => ({ seconds, name, say: description, schema: { name, description, file: `/film/film-${id}-wide.mp4`, poster: `/film/film-${id}-wide.webp`, seconds, uploaded } });
export const films = {
  roller: film("roller", "How the Luxus Finds pet hair roller works", "A short film of the self-cleaning pet hair roller. The handle comes out of the chamber and snaps on, the fabric drum turns both ways, and one button opens the lid for emptying. Music only, no speech.", 11),
  box: film("box", "Inside the Luxus Finds Pet Hair Control Kit", "A short film of the Pet Hair Control Kit. The printed box opens to show the roller, the detailing scraper and the grooming glove, then each tool in turn. Music only, no speech.", 10),
};
export type FilmId = keyof typeof films;
