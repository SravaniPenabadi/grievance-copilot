import Authority from "../models/Authority.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listAuthorities = asyncHandler(async (req, res) => {
  const showAll = req.user.role === "admin" && req.query.all === "true";
  const authorities = await Authority.find(showAll ? {} : { active: true }).sort({
    step: 1,
    name: 1,
  });
  res.json({ authorities });
});

export const createAuthority = asyncHandler(async (req, res) => {
  const authority = await Authority.create(req.body);
  res.status(201).json({ authority });
});

export const updateAuthority = asyncHandler(async (req, res) => {
  const authority = await Authority.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!authority) throw new ApiError(404, "Authority not found");
  res.json({ authority });
});