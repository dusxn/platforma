package org.raflab.platforma_server.controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.raflab.platforma_server.controllers.request.VerifyExamRegistrationRequest;
import org.raflab.platforma_server.controllers.response.ExamRegistrationVerificationResponse;
import org.raflab.platforma_server.services.StudentTaskService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/student/registrations")
@RequiredArgsConstructor
public class StudentRegistrationController {
    private final StudentTaskService studentTaskService;

    @PostMapping("/verify")
    public ResponseEntity<ExamRegistrationVerificationResponse> verifyRegistration(
            @Valid @RequestBody VerifyExamRegistrationRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        boolean registered = studentTaskService.isRegisteredForExamTerm(
                jwt.getSubject(),
                request.firstName(),
                request.lastName(),
                request.indexNumber(),
                request.examTermId(),
                request.groupId());

        String message = registered
                ? "Prijava je potvrđena. Nalazite se na spisku za izabrani termin i grupu."
                : "Prijava nije potvrđena. Niste na spisku za izabrani termin i grupu ili se podaci ne poklapaju sa studentskim nalogom.";

        return ResponseEntity.ok(new ExamRegistrationVerificationResponse(registered, message));
    }
}
