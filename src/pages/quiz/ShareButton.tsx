import { useState } from "react";
import styled from "styled-components";
import copy from "../../app/copy/results";
import Toast, { useToast } from "../../components/Toast";
import ResultsButton, { ResultsButtonIcon } from "./ResultsButton";

const LinkContainer = styled.label`
  order: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  color: var(--main);
  font-family: "Jost", sans-serif;
  font-size: 1.8rem;
`;

const LinkInput = styled.input`
  width: 100%;
  height: 5rem;
  padding: 0 1.5rem;
  border: solid 1px var(--main);
  border-radius: 1rem;
  color: var(--main);
  font-family: "Jost", sans-serif;
  font-size: 1.8rem;
`;

interface Props {
  link: string;
  topBreedName: string;
}

const ShareButton = ({ link, topBreedName }: Props) => {
  const [showLink, setShowLink] = useState(false);
  const { toast, showToast } = useToast();

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      showToast(copy.linkCopied);
    } catch {
      // Some browsers block copying, so show the link to copy by hand.
      setShowLink(true);
    }
  };

  const handleShare = async () => {
    if (!navigator.share) return copyLink();
    try {
      await navigator.share({
        title: copy.shareTitle,
        text: copy.shareText(topBreedName),
        url: link,
      });
    } catch (error: any) {
      // Closing the share sheet without choosing anything isn't a failure.
      if (error?.name !== "AbortError") await copyLink();
    }
  };

  return (
    <>
      <ResultsButton onClick={handleShare}>
        <ResultsButtonIcon>
          <path d="M12 15V3" />
          <path d="m7 8 5-5 5 5" />
          <path d="M5 13v7h14v-7" />
        </ResultsButtonIcon>
        {copy.share}
      </ResultsButton>
      {showLink && (
        <LinkContainer>
          {copy.copyByHand}
          <LinkInput
            readOnly
            autoFocus
            value={link}
            onFocus={(e) => e.target.select()}
          />
        </LinkContainer>
      )}
      <Toast toast={toast} />
    </>
  );
};

export default ShareButton;
