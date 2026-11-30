// ============================================================
// middleware/errorHandler.js - Global Error Handler
// ============================================================

function errorHandler(err, req, res, next) {
  console.error('Server Error:', err);

  // MySQL duplicate entry error
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'A record with this email or phone already exists.'
    });
  }

  // MySQL foreign key constraint error
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(400).json({
      success: false,
      message: 'Cannot delete this record because it is referenced by other records.'
    });
  }

  // General server error
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'An internal server error occurred.'
  });
}

module.exports = errorHandler;
