import { DogType } from "../components/DogContext";
import {
  buildVisualSection,
  DogElos,
  EloType,
  QuizType,
} from "../pages/quiz/quiz-data";
import dogRating, { coupleDogRating, DogRatings, rankDogs } from "./dog-rating";
import getNewElo from "./new-elo";

export const TOTAL_ROUNDS = 14;

const DOGS_PER_ROUND = 4;
const MAX_ROUNDS_PER_DOG = 3;
const SAMPLE_RANGE = Math.ceil((TOTAL_ROUNDS / MAX_ROUNDS_PER_DOG) * 4);

export const getElo = (dogElos: DogElos, id: string): EloType =>
  dogElos[id] ?? { elo: 1500, rounds: 0 };

/**
 * The scores that decide which dogs to show. A couple's photo rounds use both
 * people's answers but only the photos of whoever is picking, so one person's
 * picks never change what the other is shown.
 */
export const rateForPhotos = (
  dogs: DogType[],
  quiz: QuizType,
  picking?: 1 | 2
): DogRatings => {
  if (!picking) return dogRating(dogs, quiz);
  const noPhotos = buildVisualSection([]);
  return coupleDogRating(
    dogs,
    picking === 1
      ? { ...quiz, person2VisualSection: noPhotos }
      : { ...quiz, sections: [...quiz.sections.slice(0, -1), noPhotos] }
  ).combined;
};

/**
 * The next dogs to compare: the best matches so far, shown once each before any
 * is shown again.
 */
export const pickCandidates = (
  dogs: DogType[],
  ratings: DogRatings,
  dogElos: DogElos
): DogType[] => {
  const roundsPlayed = (dog: DogType) => getElo(dogElos, dog.id).rounds;
  const topDogs = rankDogs(dogs, ratings)
    .filter((dog) => roundsPlayed(dog) < MAX_ROUNDS_PER_DOG)
    .slice(0, SAMPLE_RANGE);

  for (let rounds = 0; rounds < MAX_ROUNDS_PER_DOG; rounds++) {
    const candidates = topDogs.filter((dog) => roundsPlayed(dog) === rounds);
    if (candidates.length >= DOGS_PER_ROUND)
      return candidates.slice(0, DOGS_PER_ROUND);
  }
  return topDogs.slice(0, DOGS_PER_ROUND);
};

/** Scores one round, given the dogs in the order they were picked. */
export const playRound = (dogElos: DogElos, order: string[]): DogElos => {
  const newDogElos = { ...dogElos };
  for (const id of order) {
    const { elo, rounds } = getElo(dogElos, id);
    newDogElos[id] = { elo, rounds: rounds + 1 };
  }
  order.forEach((winner, i) => {
    for (const loser of order.slice(i + 1)) {
      const [winnerElo, loserElo] = getNewElo(
        newDogElos[winner].elo,
        newDogElos[loser].elo
      );
      newDogElos[winner].elo = winnerElo;
      newDogElos[loser].elo = loserElo;
    }
  });
  return newDogElos;
};
