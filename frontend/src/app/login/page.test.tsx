import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminLoginPage from "./page";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

global.fetch = jest.fn();

describe("AdminLoginPage", () => {
  it("should render the admin login form", () => {
    render(<AdminLoginPage />);
    expect(screen.getByText("SALES PLATFORM")).toBeInTheDocument();
    expect(document.getElementById("admin-email")).toBeInTheDocument();
    expect(document.getElementById("admin-password")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Authorized users only")).toBeInTheDocument();
  });

  it("should successfully login and navigate to admin page", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          token: "jwt-token",
          admin: {
            admin_id: "1",
            email: "admin@test.com",
            full_name: "Test Admin",
            role: "admin",
          },
        },
      }),
    });
    const user = userEvent.setup();
    render(<AdminLoginPage />);
    const emailInput = document.getElementById(
      "admin-email",
    ) as HTMLInputElement;
    const passwordInput = document.getElementById(
      "admin-password",
    ) as HTMLInputElement;
    await user.type(emailInput, "admin@test.com");
    await user.type(passwordInput, "password123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/admin");
    });
  });
});
