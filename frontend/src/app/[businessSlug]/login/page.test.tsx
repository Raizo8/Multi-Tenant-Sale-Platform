import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "./page";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  __esModule: true,
  useRouter: () => ({ push: mockPush }),
  useParams: () => ({ businessSlug: "test-business" }),
}));

global.fetch = jest.fn();

describe("Business LoginPage", () => {
  it("should render the business login form", () => {
    render(<LoginPage />);
    expect(document.getElementById("email")).toBeInTheDocument();
    expect(document.getElementById("password")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in/i }),
    ).toBeInTheDocument();
  });

  it("should successfully login a user and navigate to dashboard", async () => {
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          business_id: "1",
          business_name: "Test Business",
          url_slug: "test-business",
          logo_url: null,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            token: "jwt-token",
            user: { user_id: "1", email: "user@test.com", role: "owner" },
            business: {
              business_id: "1",
              business_name: "Test Business",
              url_slug: "test-business",
            },
          },
        }),
      });
    const user = userEvent.setup();
    render(<LoginPage />);
    const emailInput = document.getElementById("email") as HTMLInputElement;
    const passwordInput = document.getElementById(
      "password",
    ) as HTMLInputElement;
    await user.type(emailInput, "user@test.com");
    await user.type(passwordInput, "password123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/test-business/dashboard");
    });
  });
});
