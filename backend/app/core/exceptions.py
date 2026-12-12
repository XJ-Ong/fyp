class AppException(Exception):
    pass

class ModelLoadError(AppException):
    pass

class PredictionError(AppException):
    pass

class LLMServiceError(AppException):
    pass
