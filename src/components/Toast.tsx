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

const Toast = ({ toast }: Props) => {
  if (!toast) return null;

  return (
    <StyledToast
      $isError={toast.isError}
      role={toast.isError ? "alert" : "status"}
      aria-live={toast.isError ? "assertive" : "polite"}
      aria-atomic="true"
    >
      {toast.message}
    </StyledToast>
  );
};

export default Toast;
