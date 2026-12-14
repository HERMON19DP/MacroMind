const pool = require("../../config/db");

async function getWeeklySummary(userId) {
  const result = await pool.query(
    `
    SELECT
      (created_at AT TIME ZONE 'Asia/Kolkata')::date AS date,

      COALESCE(SUM(total_calories), 0) AS calories,
      COALESCE(SUM(total_protein), 0) AS protein,
      COALESCE(SUM(total_carbs), 0) AS carbs,
      COALESCE(SUM(total_fat), 0) AS fat

    FROM meals

    WHERE user_id = $1

      AND (created_at AT TIME ZONE 'Asia/Kolkata')::date >=
        (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date
        - INTERVAL '6 days'

    GROUP BY (created_at AT TIME ZONE 'Asia/Kolkata')::date

    ORDER BY date
    `,
    [userId],
  );

  return result.rows;
}

async function getWeeklySummary(userId) {
  const result = await pool.query(
    `
    SELECT

      DATE(created_at) AS date,

      COALESCE(
        SUM(total_calories),
        0
      ) AS calories,

      COALESCE(
        SUM(total_protein),
        0
      ) AS protein,

      COALESCE(
        SUM(total_carbs),
        0
      ) AS carbs,

      COALESCE(
        SUM(total_fat),
        0
      ) AS fat

    FROM meals

    WHERE user_id = $1

    AND created_at >=
      CURRENT_DATE - INTERVAL '6 days'

    GROUP BY DATE(created_at)

    ORDER BY DATE(created_at)
    `,
    [userId],
  );

  return result.rows;
}

module.exports = {
  getTodaySummary,
  getWeeklySummary,
};
