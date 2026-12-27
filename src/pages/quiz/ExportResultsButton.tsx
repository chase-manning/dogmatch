import { useRef, useState } from "react";
import styled from "styled-components";
import { DogRatings, CoupleRatings } from "../../app/dog-rating";
import { DogType } from "../../components/DogContext";
import { QuizType } from "./quiz-data";
import PrintableResults from "./PrintableResults";
import ResultsButton, { ResultsButtonIcon } from "./ResultsButton";
import Toast, { useToast } from "../../components/Toast";
import loadingIcon from "../../assets/ui/loading.svg";

const Spinner = styled.img`
  height: 2.8rem;
`;

const HiddenWrapper = styled.div`
  position: fixed;
  top: 0;
  left: -100000px;
  pointer-events: none;
  opacity: 0;
  z-index: -1;
`;

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const IMAGE_WAIT_TIMEOUT_MS = 8000;

const waitForImages = (element: HTMLElement): Promise<void> => {
  const images = Array.from(element.querySelectorAll("img"));
  const pending = images
    .filter((img) => !img.complete)
    .map(
      (img) =>
        new Promise<void>((resolve) => {
          const done = () => resolve();
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        })
    );
  const allLoaded = Promise.all(pending).then(() => undefined);
  const timeout = new Promise<void>((resolve) =>
    setTimeout(resolve, IMAGE_WAIT_TIMEOUT_MS)
  );
  return Promise.race([allLoaded, timeout]);
};

interface Props {
  ratings: DogRatings;
  quiz: QuizType;
  coupleRatings?: CoupleRatings | null;
  /** The matches to print, best first. */
  dogs: DogType[];
}

const ExportResultsButton = ({
  ratings,
  quiz,
  coupleRatings,
  dogs,
}: Props) => {
  const printableRef = useRef<HTMLDivElement>(null);
  const [rendering, setRendering] = useState(false);
  const [generating, setGenerating] = useState(false);
  const { toast, showToast } = useToast();

  const handleExport = async () => {
    if (generating) return;
    setGenerating(true);
    setRendering(true);

    try {
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => requestAnimationFrame(() => r(null)));

      const node = printableRef.current;
      if (!node) throw new Error("Printable node not ready");

      await waitForImages(node);
      await new Promise((r) => setTimeout(r, 150));

      const [{ default: html2canvas }, jspdfModule] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const { jsPDF } = jspdfModule;

      const canvas = await html2canvas(node, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const canvasRatio = canvas.height / canvas.width;
      const pageRatio = pageHeight / pageWidth;

      let imgWidth: number;
      let imgHeight: number;
      if (canvasRatio > pageRatio) {
        imgHeight = pageHeight;
        imgWidth = pageHeight / canvasRatio;
      } else {
        imgWidth = pageWidth;
        imgHeight = pageWidth * canvasRatio;
      }
      const xOffset = (pageWidth - imgWidth) / 2;
      const yOffset = (pageHeight - imgHeight) / 2;

      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      pdf.addImage(imgData, "JPEG", xOffset, yOffset, imgWidth, imgHeight);

      const filename = `dogmatch-${slugify(dogs[0].general.name) || "results"}.pdf`;
      pdf.save(filename);
      showToast("Your results PDF is ready!");
    } catch (err) {
      console.error("Failed to export results:", err);
      showToast("Couldn't generate PDF. Please try again.", true);
    } finally {
      setGenerating(false);
      setRendering(false);
    }
  };

  return (
    <>
      <ResultsButton
        onClick={handleExport}
        disabled={generating}
        aria-label="Download your match results"
      >
        {generating ? (
          <>
            <Spinner src={loadingIcon} alt="loading" />
            Preparing...
          </>
        ) : (
          <>
            <ResultsButtonIcon>
              <path d="M12 3v12" />
              <path d="m7 10 5 5 5-5" />
              <path d="M5 21h14" />
            </ResultsButtonIcon>
            Download
          </>
        )}
      </ResultsButton>

      {rendering && (
        <HiddenWrapper aria-hidden>
          <PrintableResults
            ref={printableRef}
            ratings={ratings}
            quiz={quiz}
            coupleRatings={coupleRatings}
            dogs={dogs}
          />
        </HiddenWrapper>
      )}

      <Toast toast={toast} />
    </>
  );
};

export default ExportResultsButton;
