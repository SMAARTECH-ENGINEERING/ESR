const configService = require('./config.service');
const { sendSuccess } = require('../../utils/apiResponse.util');

const getAppConfig = (req, res, next) => {
  try {
    return sendSuccess(res, configService.getAppConfig(), 'App configuration retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getMenu = (req, res, next) => {
  try {
    return sendSuccess(res, configService.getMenuForRole(req.user.role), 'Menu retrieved successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAppConfig, getMenu };
