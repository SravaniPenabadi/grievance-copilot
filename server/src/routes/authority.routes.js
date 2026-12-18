import { Router } from "express";
import {
  listAuthorities,
  createAuthority,
  updateAuthority,
} from "../controllers/authority.controller.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  createAuthoritySchema,
  updateAuthoritySchema,
} from "../validators/authority.validators.js";

const router = Router();

router.use(protect);

router
  .route("/")
  .get(listAuthorities)
  .post(restrictTo("admin"), validate(createAuthoritySchema), createAuthority);

router.patch("/:id", restrictTo("admin"), validate(updateAuthoritySchema), updateAuthority);

export default router;