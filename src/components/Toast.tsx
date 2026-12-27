import { useEffect, useRef, useState } from "react";
import styled from "styled-components";

const StyledToast = styled.div<{ $isError: boolean }>`
  position: fixed;
  left: 50%;
  bottom: 3rem;
  transform: translateX(-50%);
  background: ${({ $isError }) => ($isError ? "#DC2660" : "var(--main)")};
  color: var(--bg);
  padding: 1.4rem 2.4rem;
  border-radius: 1rem;
  font-family: "Jost", sans-serif;
  font-size: 1.8rem;
  font-weight: 500;
  z-index: 10000;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
`;

interface ToastType {
  message: string;
  isError: boolean;
}

export const useToast = () => {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [toast, setToast] = useState<ToastType | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const showToast = (message: string, isError = false) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setToast({ message, isError });
    timeoutRef.current = setTimeout(() => {
      setToast(null);
      timeoutRef.current = null;
    }, 3500);
  };

  return { toast, showToast };
};

interface Props {
  toast: ToastType | null;
}

// Always on the page, as some screen readers only read out text that is added
// to a region they already know. Fixed, so it takes no room when empty.
const Region = styled.div`
  position: fixed;
`;

const Toast = ({ toast }: Props) => (
  <Region role="status">
    {toast && (
      <StyledToast $isError={toast.isError}>{toast.message}</StyledToast>
    )}
  </Region>
);

export default Toast;
