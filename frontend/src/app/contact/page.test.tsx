import { render, screen } from "@testing-library/react";
import ContactPage from "./page";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock("@/config/env", () => ({
  env: { BACKEND_API_URL: "http://localhost:3001" },
}));

describe("ContactPage", () => {
  it("should render the contact form", () => {
    render(<ContactPage />);

    expect(screen.getByRole("heading", { name: /contact us/i })).toBeInTheDocument();
    expect(
      screen.getByText(
        /interested in our platform\? fill out the form below and we'll get back to you soon\./i,
      ),
    ).toBeInTheDocument();

    expect(screen.getByText("Full Name *")).toBeInTheDocument();
    expect(screen.getByText("Email *")).toBeInTheDocument();
    expect(screen.getByText("Business Type *")).toBeInTheDocument();
    expect(screen.getByText("Message (Optional)")).toBeInTheDocument();
    expect(screen.getAllByRole("textbox")).toHaveLength(4);

    expect(
      screen.getByRole("button", { name: /submit request/i }),
    ).toBeInTheDocument();
  });
});
