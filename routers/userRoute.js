const express = require("express");

const router = express.Router();
const { authenticate } = require("../middlewares/authMiddleware");
const userController = require("../controllers/userController");

router.post("/signUp", userController.signUp);
router.post("/verifyOtp", userController.userVerify);
router.post("/login", userController.login);
router.post("/forgotPassword", userController.forgotPassword);
router.post("/resetPassword/:token", userController.resetPassword);
router.post("/booking", authenticate, userController.bookingRide);
router.get("/orderHistory", authenticate, userController.orderHistory);
router.get("/profile", authenticate, userController.userProfile);
router.put("/updateProfile", authenticate, userController.editProfile);
router.put("/logout", authenticate, userController.logoutUser);
router.put("/changePass", authenticate, userController.changePass);
router.post("/cms", userController.cmsDetail);
router.post("/review", authenticate, userController.review);
router.get("/getReviews", authenticate, userController.getReviews);
router.post("/notifiy", authenticate, userController.notification);
router.get("/getNotifications", authenticate, userController.getNotification);
router.get("/orderDetail", authenticate, userController.orderDetail);
router.post("/questions", userController.questions);
router.post("/answers", authenticate, userController.answers);

module.exports = router;
