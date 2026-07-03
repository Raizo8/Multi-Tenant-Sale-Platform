import { render, screen } from "@testing-library/react";
import InfoPage from "./page";

describe("InfoPage", () => {
  it("should render the hero section", () => {
    render(<InfoPage />);
    expect(
      screen.getByText("Transform your business with us")
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /turn chaos into control and run your business with our instant ai assistant sales platform!/i
      )
    ).toBeInTheDocument();
    expect(screen.getByText("SaaS Sales Platform")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Contact Us/i })).toHaveAttribute(
      "href",
      "/contact"
    );
  });

  it("should render the demo video with poster and source", () => {
    const { container } = render(<InfoPage />);

    const video = container.querySelector("video");
    expect(video).toBeInstanceOf(HTMLVideoElement);
    expect(video).toHaveAttribute("poster", "/thumbnail.png");
    expect(video).toHaveAttribute("controls");

    const source = video?.querySelector("source");
    expect(source).toHaveAttribute("src", "/Paper_to_SaaS_Intelligence.mp4");
    expect(source).toHaveAttribute("type", "video/mp4");
  });
});
