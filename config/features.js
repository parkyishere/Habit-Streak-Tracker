require('dotenv').config();

const features = {
  EXPERIMENT_WEEKLY_TARGETS: process.env.EXPERIMENT_WEEKLY_TARGETS !== 'false',
  EXPERIMENT_QUANTIFIABLE_HABITS: process.env.EXPERIMENT_QUANTIFIABLE_HABITS !== 'false',
  EXPERIMENT_CATEGORIES_TAGS: process.env.EXPERIMENT_CATEGORIES_TAGS !== 'false',
  EXPERIMENT_KPI_DASHBOARD: process.env.EXPERIMENT_KPI_DASHBOARD !== 'false',
  EXPERIMENT_TODOS: process.env.EXPERIMENT_TODOS !== 'false'
};

module.exports = features;
