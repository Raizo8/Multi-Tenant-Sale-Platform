import "@testing-library/jest-dom";

jest.mock("next/link", () => {
  // eslint-disable-next-line react/display-name
  return ({ children, href }) => {
    return <a href={href}>{children}</a>;
  };
});
