import { act } from "react";
import { createRoot } from "react-dom/client";
import ErrorBoundary from "./ErrorBoundary";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const Broken = (): JSX.Element => {
  throw new Error("Broken");
};

test("replaces a crashed page with a way to start again", () => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  const container = document.createElement("div");
  const root = createRoot(container);

  act(() => root.render(<ErrorBoundary>Fine</ErrorBoundary>));
  expect(container.textContent).toBe("Fine");

  act(() =>
    root.render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    )
  );
  expect(container.querySelectorAll("[role=alert] button")).toHaveLength(1);
});
