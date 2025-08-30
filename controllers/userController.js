const Models = require("../models/index");

const commonHelper = require("../helpers/commonHelper");
const Joi = require("joi");
const { err, failures, successe } = require("../helpers/response");
const helper = require("../helpers/emailTemp");
const jwt = require("jsonwebtoken");

module.exports = {
  signUp: async (req, res) => {
    try {
      const schema = Joi.object({
        fullName: Joi.string().required(),
        email: Joi.string().required(),
        countryCode: Joi.number().required(),
        phoneNo: Joi.string().required(),
        password: Joi.string().required(),
        file: Joi.string().optional(),
        role: Joi.string().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        console.log(error);
        return commonHelper.failure(res, failures.invalid);
      }

      const hashPassword = await commonHelper.bcryptpass(
        payload.value.password
      );

      const user = await Models.userModel.create({
        fullName: payload.value.fullName,
        email: payload.value.email,
        countryCode: payload.value.countryCode,
        phoneNo: payload.value.phoneNo,
        password: hashPassword,
        role: payload.value.role,
      });

      const otp = Math.floor(100000 + Math.random() * 900000);
      await commonHelper.sendSms(otp);
      user.otp = otp;
      await user.save();
      return commonHelper.success(res, successe.user, user);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  userVerify: async (req, res) => {
    try {
      const schema = Joi.object({
        id: Joi.string().required(),
        otp: Joi.number().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }
      const user = await Models.userModel.findOne({
        where: { id: payload.value.id },
      });

      if (!user) {
        return commonHelper.failure(res, failures.notFound);
      }
      if (user.otp !== payload.value.otp) {
        return commonHelper.failure(res, failures.invalid);
      }

      user.otp = null;
      await user.save();
      const token = jwt.sign({ id: user.id }, process.env.SECRET_KEY);
      user.token = token;
      await user.save();
      return commonHelper.success(res, successe.validateUser, user);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  login: async (req, res) => {
    try {
      const schema = Joi.object({
        email: Joi.string().required(),
        password: Joi.string().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }
      const user = await Models.userModel.findOne({
        where: { email: payload.value.email },
      });
      if (!user) {
        return commonHelper.failure(res, failures.notFound);
      }
      if (user.token !== null) {
        return commonHelper.failure(res, failures.userExists);
      }
      const isPasswordValid = await commonHelper.comparePassword(
        payload.value.password,
        user.password
      );

      if (!isPasswordValid) {
        return commonHelper.failure(res, failures.invalidPassword);
      }

      const token = jwt.sign({ id: user.id }, process.env.SECRET_KEY);
      user.token = token;
      await user.save();
      return commonHelper.success(res, successe.login, { user, token });
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  forgotPassword: async (req, res) => {
    try {
      const schema = Joi.object({
        email: Joi.string().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }
      const user = await Models.userModel.findOne({
        where: { email: payload.value.email },
      });
      if (!user) {
        return commonHelper.failure(res, failures.notFound);
      }
      const resetToken = jwt.sign({ id: user.id }, process.env.SECRET_KEY, {
        expiresIn: "15m",
      });
      const resetLink = `${process.env.URL}/reset-password/${resetToken}`;

      let emailTemplate = helper.passwordResetTemplate(
        user.fullName,
        resetLink
      );
      const mail = {
        emailTemplate,
        subject: "Reset Password",
        email: user.email,
      };
      await commonHelper.mailSender(mail);
      return commonHelper.success(res, successe.resetLink);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  resetPassword: async (req, res) => {
    try {
      const schema = Joi.object({
        password: Joi.string().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }
      const { token } = req.params;
      const verified = jwt.verify(token, process.env.SECRET_KEY);

      if (!verified || !verified?.id) {
        return commonHelper.failure(res, failures.invalid);
      }

      const user = await Models.userModel.update(
        { password: payload.value.password },
        {
          where: { id: verified.id },
        }
      );
      return commonHelper.success(res, successe.userDetail, user);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  bookingRide: async (req, res) => {
    try {
      const schema = Joi.object({
        pickup_location: Joi.string().required(),
        drop_location: Joi.string().required(),
        no_Of_People: Joi.number().required(),
        no_Of_Suitcase: Joi.number().required(),
        date: Joi.date().required(),
        time: Joi.string().required(),
        rideType: Joi.string().required(),
        image: Joi.string().optional(),
      });

      // Joi validate
      const { error, value } = schema.validate(req.body);
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }

      const userId = req.user.id;
      if (!userId) {
        return commonHelper.failure(res, failures.invalid);
      }

      let file = req.files?.file;
      if (!file) {
        console.log("No file uploaded");
        return commonHelper.failure(res, failures.fileNotFound);
      }

      const imagePath = await commonHelper.fileUpload(file);

      const booking = await Models.bookingModel.create({
        userId,
        pickup_location: value.pickup_location,
        drop_location: value.drop_location,
        no_Of_People: value.no_Of_People,
        no_Of_Suitcase: value.no_Of_Suitcase,
        date: value.date,
        time: value.time,
        image: imagePath, // ✅ now string
      });

      return commonHelper.success(res, successe.booked, booking);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },

  orderHistory: async (req, res) => {
    try {
      const userId = req.user.id;
      if (!userId) {
        return commonHelper.failure(res, failures.invalid);
      }
      const history = await Models.bookingModel.findAll({
        where: { userId, status: "ongoing" },
      });
      commonHelper.success(res, successe.cartProduct, history);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  userProfile: async (req, res) => {
    try {
      const userId = req.user.id;
      if (!userId) {
        return commonHelper.failure(res, failures.invalid);
      }
      const profile = await Models.userModel.findAll({
        where: { id: userId },
      });
      commonHelper.success(res, successe.userDetail, profile);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  editProfile: async (req, res) => {
    try {
      const userId = req.user.id;
      if (!userId) {
        return commonHelper.failure(res, failures.notFound);
      }
      const schema = Joi.object({
        fullName: Joi.string().required(),
        email: Joi.string().required(),
        phoneNo: Joi.string().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }
      const user = await Models.userModel.update(
        {
          fullName: payload.value.fullName,
          email: payload.value.email,
          phoneNo: payload.value.phoneNo,
        },
        {
          where: { id: userId },
        }
      );
      return commonHelper.success(res, successe.updateProfile, user);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  logoutUser: async (req, res) => {
    try {
      const userId = req.user.id;
      if (!userId) {
        return commonHelper.failure(res, failures.notFound);
      }
      const user = await Models.userModel.findOne({ where: { id: userId } });
      if (!user) {
        return commonHelper.failure(res, failures.notFound);
      }
      if (user.token == null) {
        return commonHelper.failure(res, failures.logoutUser);
      }
      await Models.userModel.update({ token: null }, { where: { id: userId } });
      return commonHelper.success(res, successe.loggedOut);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  changePass: async (req, res) => {
    try {
      const userId = req.user.id;
      if (!userId) {
        return commonHelper.failure(res, failures.notFound);
      }
      const user = await Models.userModel.findOne({ where: { id: userId } });
      if (!user) {
        return commonHelper.failure(res, failures.notFound);
      }
      const schema = Joi.object({
        currentPass: Joi.string().required,
        newPass: Joi.string().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }
      const validPass = await commonHelper.comparePassword(
        payload.value.currentPass,
        user.password
      );
      if (!validPass) {
        return commonHelper.failure(res, failures.invalid);
      }
      const password = payload.value.newPass;

      const hashPassword = await commonHelper.bcryptpass(password);
      const changepas = await Models.userModel.update(
        { password: hashPassword },
        { where: { id: userId } }
      );
      return commonHelper.success(res, successe.updateProfile, changepas);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  cmsDetail: async (req, res) => {
    try {
      const schema = Joi.object({
        type: Joi.number().required(),
        title: Joi.string().required(),
        description: Joi.string().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }
      const types = await Models.cmsModel.create({
        type: payload.value.type,
        title: payload.value.title,
        description: payload.value.description,
      });
      return commonHelper.success(res, successe.cmsDetail, types);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  review: async (req, res) => {
    try {
      const userId = req.user.id;
      if (!userId) {
        return commonHelper.failure(res, failures.notFound);
      }
      const schema = Joi.object({
        ratedBy: Joi.string().required(),
        ratedTo: Joi.string().required(),
        review: Joi.string().required(),
        rating: Joi.number().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }
      const reviews = await Models.reviewModel.create({
        ratedBy: userId,
        ratedTo: payload.value.ratedTo,
        review: payload.value.review,
        rating: payload.value.rating,
      });
      return commonHelper.success(res, successe.review, reviews);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  getReviews: async (req, res) => {
    try {
      const userId = req.user.id;
      if (!userId) {
        return commonHelper.failure(res, failures.notFound);
      }
      const reviews = await Models.reviewModel.findAll();
      commonHelper.success(res, successe.review, reviews);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  notification: async (req, res) => {
    try {
      const userId = req.user.id;
      if (!userId) {
        return commonHelper.failure(res, failures.notFound);
      }
      const schema = Joi.object({
        sendTo: Joi.string().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }
      const notific = await Models.notificationModel.create({
        sendBy: userId,
        sendTo: payload.value.sendTo,
      });
      return commonHelper.success(res, successe.notifications, notific);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  getNotification: async (req, res) => {
    try {
      const userId = req.user.id;
      if (!userId) {
        return commonHelper.failure(res, failures.notFound);
      }
      const notification = await Models.notificationModel.findAll({
        where: { sendTo: userId },
      });
      return commonHelper.success(res, successe.notifications, notification);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  orderDetail: async (req, res) => {
    try {
      const userId = req.user.id;
      if (!userId) {
        return commonHelper.failure(res, failures.notFound);
      }
      const driver = await Models.userModel.findOne({
        where: { id: userId },
      });
      if (!driver) {
        return commonHelper.failure(res, failures.notFound);
      }
      const schema = Joi.object({
        orderId: Joi.string().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }
      const order = await Models.bookingModel.findOne({
        where: { id: payload.value.orderId },
      });
      return commonHelper.success(res, successe.orders, order);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  questions: async (req, res) => {
    try {
      const schema = Joi.object({
        questions: Joi.string().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }
      const question = await Models.questionsModel.create({
        questions: payload.value.questions,
      });
      return commonHelper.success(res, successe.add, question);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
  answers: async (req, res) => {
    try {
      const userId = req.user.id;
      if (!userId) {
        return commonHelper.failure(res, failures.notFound);
      }
      const schema = Joi.object({
        answers: Joi.string().required(),
      });
      const { error, payload } = await commonHelper.validateUser(
        schema,
        req.body
      );
      if (error) {
        return commonHelper.failure(res, failures.invalid);
      }
      const answer = await Models.answersModel.create({
        userId,
        answers: payload.value.answers,
      });
      return commonHelper.success(res, successe.add, answer);
    } catch (error) {
      console.log(error);
      return commonHelper.serverError(res, err.server, error);
    }
  },
};
