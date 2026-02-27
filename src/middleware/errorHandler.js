const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);

    if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({
            success: false,
            message: 'Duplicate entry - this record already exists'
        });
    }

    if (err.message.includes('FOREIGN KEY constraint failed')) {
        return res.status(422).json({
            success: false,
            message: 'Invalid reference - related record not found'
        });
    }

    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
};

const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

module.exports = {
    errorHandler,
    asyncHandler
};
