# RAF Platforma – studentski klijent

Trenutni korak klijenta je osnovni ekran za proveru prijave studenta na polaganje.

## Pokretanje

1. Pokrenuti Spring Boot backend i bazu podataka.
2. U direktorijumu `client` pokrenuti `npm install` (prvi put), pa `npm start`.
3. Angular aplikacija je dostupna na `http://localhost:4200`.

Razvojni proxy prosleđuje `/api` zahteve backend-u na `http://127.0.0.1:8090`.

## Provera prijave

Student se prijavljuje postojećim korisničkim imenom i lozinkom, zatim unosi ime,
prezime, broj indeksa, ID termina i ID grupe. API proverava da li lični podaci
odgovaraju studentskom nalogu i da li je student na spisku za baš tu grupu i termin.
Ako provera ne uspe, ekran prikazuje poruku da prijava nije potvrđena.

Provera koristi `POST /api/student/registrations/verify` i zahteva studentski JWT.

## Preuzimanje zadatka

Nakon potvrde prijave klijent ucitava zadatke studenta i prikazuje samo one koji
pripadaju izabranoj grupi i terminu. Dugme za preuzimanje poziva
`GET /api/student/tasks/{taskId}/download`; backend ponovo proverava prijavu i
vremenski prozor polaganja pre nego sto vrati ZIP arhivu.