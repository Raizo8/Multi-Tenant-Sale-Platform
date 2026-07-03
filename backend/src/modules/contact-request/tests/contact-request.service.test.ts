import { ContactRequestService } from "../contact-request.service";
import { ContactRequestRepository } from "../contact-request.repository";
import { ContactRequest, RequestBody } from "../contact-request.types";

jest.mock("../contact-request.repository");

describe("ContactRequestService", () => {
  let service: ContactRequestService;
  let mockRepository: jest.Mocked<ContactRequestRepository>;

  const baseRequest: RequestBody = {
    full_name: "Han",
    email: "han@example.com",
    business_type: "Coffee Shop",
  };

  const makeContactRequest = (
    request: Partial<ContactRequest> = {},
  ): ContactRequest => ({
    request_id: "1",
    full_name: baseRequest.full_name,
    email: baseRequest.email,
    business_type: baseRequest.business_type,
    message: "",
    created_at: new Date(),
    updated_at: new Date(),
    ...request,
  });

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ContactRequestService();
    mockRepository = service[
      "repository"
    ] as jest.Mocked<ContactRequestRepository>;
  });
  it("should successfully create a contact request", async () => {
    const mockRequest = baseRequest;
    const mockContactRequest = makeContactRequest();
    mockRepository.createContactRequest.mockResolvedValue(mockContactRequest);

    const result = await service.createContactRequest(mockRequest);

    expect(result).toEqual({
      requestId: "1",
      message: "Contact request submitted successfully",
    });
    const { full_name, email, business_type, message } = mockRequest;
    expect(mockRepository.createContactRequest).toHaveBeenCalledWith(
      full_name,
      email,
      business_type,
      message,
    );
  });
  it("should successfully get all contact requests", async () => {
    const mockContactRequests: ContactRequest[] = [
      makeContactRequest({
        request_id: "2",
        full_name: "Min Kyaw",
        email: "minkyaw@example.com",
        message: "demo message",
      }),
    ];
    mockRepository.getAllContactRequests.mockResolvedValue(mockContactRequests);
    const result = await service.getAllContactRequests();
    expect(result).toEqual(mockContactRequests);
    expect(mockRepository.getAllContactRequests).toHaveBeenCalled();
  });

  it("should successfully get a contact request by id", async () => {
    const mockContactRequest = makeContactRequest({ message: "demo message" });
    mockRepository.getContactRequestById.mockResolvedValue(mockContactRequest);
    const result = await service.getContactRequestById("1");
    expect(result).toEqual(mockContactRequest);
    expect(mockRepository.getContactRequestById).toHaveBeenCalledWith("1");
  });

  it("should successfully delete a contact request", async () => {
    const mockContactRequest = makeContactRequest({ message: "demo message" });
    mockRepository.getContactRequestById.mockResolvedValue(mockContactRequest);
    mockRepository.deleteContactRequest.mockResolvedValue({ deleted: 1 });
    const result = await service.deleteContactRequest("1");
    expect(result).toEqual({ message: "Contact deleted successfully" });
    expect(mockRepository.deleteContactRequest).toHaveBeenCalledWith("1");
  });
});
