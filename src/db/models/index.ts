import { Sequelize } from 'sequelize';

import { initOrganization, Organization } from './Organization';
import { initUser, User } from './User';
import { initTest, Test } from './Test';
import { initQuestion, Question } from './Question';
import { initCandidate, Candidate } from './Candidate';
import { initAttempt, Attempt } from './Attempt';
import { initResponse, Response } from './Response';
import { initProctorLog, ProctorLog } from './ProctorLog';
import { initAccessCode, AccessCode } from './AccessCode';

export { Organization, User, Test, Question, Candidate, Attempt, Response, ProctorLog, AccessCode };

export async function initModels(sequelize: Sequelize): Promise<void> {
  // Initialize all models
  initOrganization(sequelize);
  initUser(sequelize);
  initTest(sequelize);
  initQuestion(sequelize);
  initCandidate(sequelize);
  initAttempt(sequelize);
  initResponse(sequelize);
  initProctorLog(sequelize);
  initAccessCode(sequelize);

  // Setup associations
  setupAssociations();
}

function setupAssociations(): void {
  // Organization -> Users (1:N)
  Organization.hasMany(User, {
    foreignKey: 'organizationId',
    as: 'users',
  });

  User.belongsTo(Organization, {
    foreignKey: 'organizationId',
    as: 'organization',
  });

  // Organization -> Tests (1:N)
  Organization.hasMany(Test, {
    foreignKey: 'organizationId',
    as: 'tests',
  });

  Test.belongsTo(Organization, {
    foreignKey: 'organizationId',
    as: 'organization',
  });

  // User (Recruiter/Creator) -> Tests (1:N)
  User.hasMany(Test, {
    foreignKey: 'creatorId',
    as: 'createdTests',
  });

  Test.belongsTo(User, {
    foreignKey: 'creatorId',
    as: 'creator',
  });

  // Test -> Questions (1:N)
  Test.hasMany(Question, {
    foreignKey: 'testId',
    as: 'questions',
    onDelete: 'CASCADE',
  });

  Question.belongsTo(Test, {
    foreignKey: 'testId',
    as: 'test',
  });

  // Candidate -> Attempts (1:N)
  Candidate.hasMany(Attempt, {
    foreignKey: 'candidateId',
    as: 'attempts',
  });

  Attempt.belongsTo(Candidate, {
    foreignKey: 'candidateId',
    as: 'candidate',
  });

  // Test -> Attempts (1:N)
  Test.hasMany(Attempt, {
    foreignKey: 'testId',
    as: 'attempts',
  });

  Attempt.belongsTo(Test, {
    foreignKey: 'testId',
    as: 'test',
  });

  // Attempt -> Responses (1:N)
  Attempt.hasMany(Response, {
    foreignKey: 'attemptId',
    as: 'responses',
    onDelete: 'CASCADE',
  });

  Response.belongsTo(Attempt, {
    foreignKey: 'attemptId',
    as: 'attempt',
  });

  // Question -> Responses (1:N)
  Question.hasMany(Response, {
    foreignKey: 'questionId',
    as: 'responses',
  });

  Response.belongsTo(Question, {
    foreignKey: 'questionId',
    as: 'question',
  });

  // Attempt -> ProctorLogs (1:N)
  Attempt.hasMany(ProctorLog, {
    foreignKey: 'attemptId',
    as: 'proctorLogs',
    onDelete: 'CASCADE',
  });

  ProctorLog.belongsTo(Attempt, {
    foreignKey: 'attemptId',
    as: 'attempt',
  });

  // Test -> AccessCodes (1:N)
  Test.hasMany(AccessCode, {
    foreignKey: 'testId',
    as: 'accessCodes',
    onDelete: 'CASCADE',
  });

  AccessCode.belongsTo(Test, {
    foreignKey: 'testId',
    as: 'test',
  });

  // User -> AccessCodes (creator)
  User.hasMany(AccessCode, {
    foreignKey: 'createdBy',
    as: 'createdAccessCodes',
  });

  AccessCode.belongsTo(User, {
    foreignKey: 'createdBy',
    as: 'creator',
  });
}
