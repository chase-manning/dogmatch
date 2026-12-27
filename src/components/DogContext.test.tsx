import { act, StrictMode } from "react";
import { createRoot, Root } from "react-dom/client";
import useDogs from "../app/use-dogs";
import { breed } from "../test/breeds";
import DogContextProvider, { DogContextType } from "./DogContext";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const respond = (body: unknown, ok = true) =>
  Promise.resolve({ ok, status: ok ? 200 : 500, json: async () => body });

const dogs = [breed("beagle"), breed("pug")];
const success = () => respond({ status: "success", data: dogs });

let context: DogContextType;
let root: Root;

const Reader = () => {
  context = useDogs();
  return null;
};

const render = async () => {
  root = createRoot(document.createElement("div"));
  await act(async () => {
    root.render(
      <StrictMode>
        <DogContextProvider>
          <Reader />
        </DogContextProvider>
      </StrictMode>
    );
  });
};

afterEach(() => act(() => root.unmount()));

test("publishes the dogs", async () => {
  global.fetch = jest.fn(success) as jest.Mock;
  await render();
  expect(context).toMatchObject({ dogs, loading: false, error: null });
});

test.each([
  ["the API is unreachable", () => Promise.reject(new Error("Failed"))],
  ["the API returns an error", () => respond({ status: "error" }, false)],
  ["there is no data", () => respond({ status: "error" })],
  ["the data is not a list", () => respond({ data: {} })],
  ["the list is empty", () => respond({ data: [] })],
])("publishes an error when %s, and retries", async (_, fail) => {
  global.fetch = jest.fn(fail) as jest.Mock;
  await render();
  expect(context).toMatchObject({ dogs: [], loading: false });
  expect(context.error).toBeTruthy();

  let finish = () => {};
  global.fetch = jest.fn(
    () => new Promise((resolve) => (finish = () => resolve(success())))
  ) as jest.Mock;
  act(() => context.retry());
  expect(context).toMatchObject({ dogs: [], loading: true, error: null });

  await act(async () => finish());
  expect(context).toMatchObject({ dogs, loading: false, error: null });
});
