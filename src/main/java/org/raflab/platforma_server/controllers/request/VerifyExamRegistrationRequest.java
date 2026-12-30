package org.raflab.platforma_server.controllers.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record VerifyExamRegistrationRequest(
        @NotBlank String firstName,
        @NotBlank String lastName,
        @NotBlank String indexNumber,
        @NotNull @Positive Long examTermId,
        @NotNull @Positive Long groupId
) {
}
