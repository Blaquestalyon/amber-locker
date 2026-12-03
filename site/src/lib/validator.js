'use strict';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email) {
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return { valid: false, error: "That address wouldn't survive the mail sorter. Check it and resubmit." };
  }
  return { valid: true, error: null };
}

function validateOrderIntent({ item_slugs, requester_name, requester_email, notes }) {
  const errors = {};

  if (!Array.isArray(item_slugs) || item_slugs.length < 1) {
    errors.item_slugs = 'At least one item is required.';
  }

  if (!requester_name || typeof requester_name !== 'string' || requester_name.trim().length === 0) {
    errors.requester_name = 'Your name is required.';
  } else if (requester_name.trim().length > 80) {
    errors.requester_name = 'Name must be 80 characters or fewer.';
  }

  const emailResult = validateEmail(requester_email);
  if (!emailResult.valid) {
    errors.requester_email = emailResult.error;
  }

  if (notes && notes.length > 500) {
    errors.notes = 'Notes must be 500 characters or fewer.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

function validateMemoCompose({ issue_no, subject, body_md, episode_ref }) {
  const errors = {};

  if (issue_no === undefined || issue_no === null || isNaN(Number(issue_no))) {
    errors.issue_no = 'Issue number is required.';
  }

  if (!subject || typeof subject !== 'string' || subject.trim().length === 0) {
    errors.subject = 'Subject is required.';
  } else if (subject.trim().length > 200) {
    errors.subject = 'Subject must be 200 characters or fewer.';
  }

  if (!body_md || typeof body_md !== 'string' || body_md.trim().length === 0) {
    errors.body_md = 'Memo body is required.';
  }

  if (episode_ref !== undefined && episode_ref !== null && episode_ref !== '') {
    if (isNaN(Number(episode_ref)) || Number(episode_ref) < 1) {
      errors.episode_ref = 'Episode reference must be a valid episode number.';
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

module.exports = { EMAIL_REGEX, validateEmail, validateOrderIntent, validateMemoCompose };
