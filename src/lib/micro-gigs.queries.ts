import { getCompanyReviewQueue, getGigBoard } from "./micro-gigs.functions";

export const gigBoardQueryOptions = {
  queryKey: ["gig-board"],
  queryFn: () => getGigBoard(),
};

export const companyReviewQueryOptions = {
  queryKey: ["company-review"],
  queryFn: () => getCompanyReviewQueue(),
};
