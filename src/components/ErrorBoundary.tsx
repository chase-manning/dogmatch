import { Component, CSSProperties, ReactNode } from "react";
import copy from "../app/copy/site.json";
import { writeQuizDataCache } from "../app/quiz-data-cache";

// Plain elements and styles, as anything else may be what crashed.
const page: CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 24,
  padding: 24,
  textAlign: "center",
  fontFamily: '"Kumbh Sans", sans-serif',
  fontSize: 18,
  color: "#1D5D9B",
};

const button: CSSProperties = {
  height: 54,
  padding: "0 32px",
  border: "none",
  borderRadius: 8,
  background: "#1D5D9B",
  color: "white",
  fontFamily: '"Jost", sans-serif',
  fontSize: 19,
  fontWeight: 600,
  cursor: "pointer",
};

const startAgain = () => {
  writeQuizDataCache(null);
  window.location.assign("/");
};

interface Props {
  children: ReactNode;
}

class ErrorBoundary extends Component<Props, { crashed: boolean }> {
  state = { crashed: false };

  static getDerivedStateFromError() {
    return { crashed: true };
  }

  render() {
    if (!this.state.crashed) return this.props.children;
    return (
      <div role="alert" style={page}>
        <h1>{copy.crash.title}</h1>
        <p>{copy.crash.message}</p>
        <button style={button} onClick={startAgain}>
          {copy.crash.button}
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
