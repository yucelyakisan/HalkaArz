using System.Text.RegularExpressions;
using FluentValidation;
using HalkaArz.API.DTOs;

namespace HalkaArz.API.Validators;

public class UpdateUserRequestValidator : AbstractValidator<UpdateUserRequest>
{
    public UpdateUserRequestValidator()
    {
        RuleFor(x => x.FirstName)
            .Must(value => !string.IsNullOrWhiteSpace(value))
            .WithMessage("Ad alanı zorunludur.")
            .DependentRules(() =>
            {
                RuleFor(x => x.FirstName)
                    .Must(value => value is not null && value.Trim().Length >= 2)
                    .WithMessage("Ad en az 2 karakter olmalıdır.");

                RuleFor(x => x.FirstName)
                    .Must(value => value is not null && value.Trim().Length <= 100)
                    .WithMessage("Ad en fazla 100 karakter olabilir.");
            });

        RuleFor(x => x.LastName)
            .Must(value => !string.IsNullOrWhiteSpace(value))
            .WithMessage("Soyad alanı zorunludur.")
            .DependentRules(() =>
            {
                RuleFor(x => x.LastName)
                    .Must(value => value is not null && value.Trim().Length >= 2)
                    .WithMessage("Soyad en az 2 karakter olmalıdır.");

                RuleFor(x => x.LastName)
                    .Must(value => value is not null && value.Trim().Length <= 100)
                    .WithMessage("Soyad en fazla 100 karakter olabilir.");
            });

        RuleFor(x => x.Email)
            .Must(value => !string.IsNullOrWhiteSpace(value))
            .WithMessage("E-posta alanı zorunludur.")
            .DependentRules(() =>
            {
                RuleFor(x => x.Email)
                    .Must(value => value is not null && value.Trim().Length <= 256)
                    .WithMessage("E-posta en fazla 256 karakter olabilir.");

                RuleFor(x => x.Email)
                    .Must(value => value is not null && value.Trim().Length > 0 && value.Contains('@'))
                    .WithMessage("Geçerli bir e-posta adresi giriniz.");
            });

        RuleFor(x => x.UserName)
            .Must(value => !string.IsNullOrWhiteSpace(value))
            .WithMessage("Kullanıcı adı alanı zorunludur.")
            .DependentRules(() =>
            {
                RuleFor(x => x.UserName)
                    .Must(value => value is not null && value.Trim().Length >= 3)
                    .WithMessage("Kullanıcı adı en az 3 karakter olmalıdır.");

                RuleFor(x => x.UserName)
                    .Must(value => value is not null && value.Trim().Length <= 50)
                    .WithMessage("Kullanıcı adı en fazla 50 karakter olabilir.");

                RuleFor(x => x.UserName)
                    .Must(value => value is not null && !value.Contains(' '))
                    .WithMessage("Kullanıcı adı boşluk içeremez.");

                RuleFor(x => x.UserName)
                    .Must(value => value is not null && value.Trim().Length > 0 && Regex.IsMatch(value.Trim(), "^[a-zA-Z0-9._-]+$"))
                    .WithMessage("Kullanıcı adı sadece harf, rakam, nokta, tire ve alt çizgi içerebilir.");
            });
    }
}
