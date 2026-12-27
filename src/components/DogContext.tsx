import { createContext, useCallback, useEffect, useState } from "react";
import { fetchDogs } from "../app/site.mjs";

export interface DogContextType {
  dogs: DogType[];
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export const DogContext = createContext<DogContextType>({
  dogs: [],
  loading: true,
  error: null,
  retry: () => {},
});

export interface DogType {
  id: string;
  general: {
    name: string;
    group: string;
    personalityTraits: string[];
    shortDescription: string;
    longDescription: string;
    popularity: number;
    height: number;
    weight: number;
    lifespan: number;
  };
  physical: {
    size: number;
    lifespan: number;
    droolingFrequency: number;
    coatStyle: string;
    coatTexture: string;
    coatLength: number;
    doubleCoat: boolean;
  };
  behavior: {
    familyAffection: number;
    childFriendly: number;
    dogSociability: number;
    friendlinessToStrangers: number;
    playfulness: number;
    protectiveInstincts: number;
    adaptability: number;
    barkingFrequency: number;
  };
  care: {
    sheddingAmount: number;
    groomingFrequency: number;
    exerciseNeeds: number;
    mentalStimulationNeeds: number;
    trainingDifficulty: number;
  };
  health?: {
    note: string;
    sources: { title: string; url: string }[];
  };
  images: {
    small: {
      indoors: string;
      outdoors: string;
      studio: string;
    };
    large: {
      indoors: string;
      outdoors: string;
      studio: string;
    };
  };
}

interface Props {
  children: React.ReactNode;
}

const DogContextProvider = ({ children }: Props) => {
  const [dogs, setDogs] = useState<DogType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    setLoading(true);
    setError(null);

    const load = async () => {
      try {
        const loadedDogs = await fetchDogs();
        if (isCurrent) setDogs(loadedDogs);
      } catch (error: any) {
        if (isCurrent) setError(error.message);
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    load();

    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((prev) => prev + 1), []);

  return (
    <DogContext.Provider value={{ dogs, loading, error, retry }}>
      {children}
    </DogContext.Provider>
  );
};

export default DogContextProvider;
