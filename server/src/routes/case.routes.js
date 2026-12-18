import { Router } from "express";
import {
  createCase,
  listCases,
  getCase,
  updateCase,
  addEvent,
  getRoute,
  deleteCase,
} from "../controllers/case.controller.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createCaseSchema, updateCaseSchema, eventSchema } from "../validators/case.validators.js";

const router = Router();

router.use(protect);

router.route("/").get(listCases).post(validate(createCaseSchema), createCase);

router
  .route("/:id")
  .get(getCase)
  .patch(validate(updateCaseSchema), updateCase)
  .delete(deleteCase);

router.post("/:id/events", validate(eventSchema), addEvent);
router.get("/:id/route", getRoute);

export default router;