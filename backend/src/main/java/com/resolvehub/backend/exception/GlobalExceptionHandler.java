package com.resolvehub.backend.exception;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class GlobalExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);
    private ResponseEntity<ErrorResponse> response(HttpStatus status, String message, HttpServletRequest request) { return ResponseEntity.status(status).body(new ErrorResponse(java.time.Instant.now(), status.value(), message, request.getRequestURI())); }
    @ExceptionHandler(ResourceNotFoundException.class) ResponseEntity<ErrorResponse> notFound(ResourceNotFoundException e, HttpServletRequest r) { return response(HttpStatus.NOT_FOUND, e.getMessage(), r); }
    @ExceptionHandler({UnauthorizedException.class, AccessDeniedException.class}) ResponseEntity<ErrorResponse> forbidden(RuntimeException e, HttpServletRequest r) { return response(HttpStatus.FORBIDDEN, e.getMessage(), r); }
    @ExceptionHandler(MethodArgumentNotValidException.class) ResponseEntity<ErrorResponse> invalid(MethodArgumentNotValidException e, HttpServletRequest r) { String m = e.getBindingResult().getFieldErrors().stream().findFirst().map(x -> x.getField()+": "+x.getDefaultMessage()).orElse("Invalid request"); return response(HttpStatus.BAD_REQUEST, m, r); }
    @ExceptionHandler(ConstraintViolationException.class) ResponseEntity<ErrorResponse> constraint(ConstraintViolationException e, HttpServletRequest r) { String message = e.getConstraintViolations().stream().findFirst().map(v -> v.getPropertyPath() + ": " + v.getMessage()).orElse("Invalid request"); return response(HttpStatus.BAD_REQUEST, message, r); }
    @ExceptionHandler(IllegalArgumentException.class) ResponseEntity<ErrorResponse> bad(IllegalArgumentException e, HttpServletRequest r) { return response(HttpStatus.BAD_REQUEST, e.getMessage(), r); }
    @ExceptionHandler(Exception.class) ResponseEntity<ErrorResponse> generic(Exception e, HttpServletRequest r) { log.error("Unhandled {} {}", r.getMethod(), r.getRequestURI(), e); return response(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong. Please try again.", r); }
}

