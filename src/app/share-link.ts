import { DogType } from "../components/DogContext";
import { DogRatings } from "./dog-rating";
import { RESULTS_PATH } from "./paths";

const SITE_ORIGIN = "https://dogmatch.me";
const SITE_HOSTS = ["dogmatch.me", "www.dogmatch.me"];
const MAX_MATCHES = 10;

export const MATCHES_PARAM = "m";

export interface SharedMatch {
  dog: DogType;
  /** From 0 to 100. */
  percent: number;
}

/** Shared links use the main address, except on test and preview sites. */
export const getShareOrigin = ({
  hostname,
  origin,
}: Pick<Location, "hostname" | "origin">): string =>
  SITE_HOSTS.includes(hostname) ? SITE_ORIGIN : origin;

export const buildShareLink = (
  origin: string,
  rankedDogs: DogType[],
  ratings: DogRatings
): string => {
  const matches = rankedDogs
    .slice(0, MAX_MATCHES)
    .map(
      ({ id }) =>
        `${encodeURIComponent(id)}-${Math.round(ratings[id].percent * 100)}`
    );
  return `${origin}${RESULTS_PATH}?${MATCHES_PARAM}=${matches.join(",")}`;
};

/** Reads the matches out of a link, leaving out anything that isn't valid. */
export const parseSharedMatches = (
  value: string | null,
  dogs: DogType[]
): SharedMatch[] => {
  const matches: SharedMatch[] = [];
  for (const entry of (value ?? "").normalize("NFC").split(",")) {
    // Ids contain hyphens too, so the percentage follows the last one.
    const [, id, percent] = entry.trim().match(/^(.+)-(\d+)$/) ?? [];
    const dog = dogs.find((d) => d.id === id);
    if (!dog || matches.some((match) => match.dog === dog)) continue;
    matches.push({ dog, percent: Math.min(100, Number(percent)) });
  }
  return matches.slice(0, MAX_MATCHES);
};
