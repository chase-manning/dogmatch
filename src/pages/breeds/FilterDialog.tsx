import { useEffect, useRef } from "react";
import styled from "styled-components";

import copy from "../../app/copy/directory";
import Button from "../../components/Button";

const StyledFilterDialog = styled.dialog`
  position: fixed;
  inset: 0 0 0 auto;
  width: 100%;
  height: 100dvh;
  max-width: 62rem;
  max-height: none;
  border: none;
  outline: none;
  background: var(--bg);

  &[open] {
    display: flex;
    flex-direction: column;
  }

  &::backdrop {
    background: none;
    backdrop-filter: blur(4px);
  }
`;

const Content = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 1rem 2.5rem 2.5rem;
  overflow-y: auto;
  overscroll-behavior: contain;
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  border-top: 1px solid var(--sub);
  padding: 1.5rem 2.5rem;
`;

const ResultCount = styled.div`
  font-size: 2.2rem;
  font-weight: 600;
`;

interface Props {
  resultCount: number | null;
  onClose: () => void;
  children: React.ReactNode;
}

const FilterDialog = ({ resultCount, onClose, children }: Props) => {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const { current } = dialog;
    if (current && !current.open) {
      current.showModal();
      current.focus();
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // The browser returns focus to the Filters button when the dialog closes
  const close = () => dialog.current?.close();

  return (
    <StyledFilterDialog
      ref={dialog}
      tabIndex={-1}
      aria-label="Filters"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <Content>{children}</Content>
      <Footer>
        <ResultCount role="status">
          {resultCount !== null && copy.dialogResultCount(resultCount)}
        </ResultCount>
        <Button primary action={close}>
          Close
        </Button>
      </Footer>
    </StyledFilterDialog>
  );
};

export default FilterDialog;
