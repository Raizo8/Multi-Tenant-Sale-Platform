import { render, screen } from "@testing-library/react";
import RegisterBusinessPage from "../page";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock("@/config/env", () => ({
  env: { BACKEND_API_URL: "http://localhost:3001" },
}));

describe("RegisterBusinessPage", () => {
  it("should render register business form", () => {
    render(<RegisterBusinessPage />);
    expect(screen.getByText("Register Your Business")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /register business/i }),
    ).toBeInTheDocument();
  });
});
