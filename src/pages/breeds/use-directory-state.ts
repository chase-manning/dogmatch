import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  DirectoryState,
  parseDirectoryState,
  toQuery,
} from "./directory-state";

const WRITE_DELAY = 400;

/**
 * The directory's state lives in the address, so Back, reload and shared links
 * all work. Changes show straight away and reach the address shortly after the
 * last one.
 */
const useDirectoryState = () => {
  const { key, search } = useLocation();
  const navigate = useNavigate();
  const [edit, setEdit] = useState<{ key: string; state: DirectoryState }>();

  // An edit belongs to the history entry it was made on. Going anywhere else,
  // or writing it to the address, makes it out of date.
  const unsaved = edit?.key === key ? edit.state : null;
  const saved = useMemo(() => parseDirectoryState(search), [search]);
  const state = unsaved ?? saved;

  useEffect(() => {
    if (!unsaved) return;
    const save = () =>
      navigate({ search: toQuery(unsaved) }, { replace: true });
    // Following a link leaves the page, so save first for the way back
    const saveBeforeLink = ({ target }: MouseEvent) => {
      if ((target as Element).closest("a")) save();
    };
    const timer = setTimeout(save, WRITE_DELAY);
    document.addEventListener("click", saveBeforeLink, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", saveBeforeLink, true);
    };
  }, [unsaved, navigate]);

  /** Any change to what is listed starts again from page one. */
  const update = (changes: Partial<DirectoryState>) =>
    setEdit({ key, state: { ...state, ...changes, page: 1 } });

  const goToPage = (page: number) => {
    if (unsaved) navigate({ search: toQuery(unsaved) }, { replace: true });
    navigate({ search: toQuery({ ...state, page }) });
  };

  return { state, update, goToPage };
};

export default useDirectoryState;
