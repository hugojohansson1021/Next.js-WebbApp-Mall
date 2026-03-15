'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

type ContactFormState = {
  name: string;
  email: string;
  message: string;
};

// XSS-skydd: Sanitize input function (behåller mellanslag)
const sanitizeInput = (input: string): string => {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

// Validering av e-post
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validering av längd och innehåll
const validateInput = (value: string, minLength: number, maxLength: number): boolean => {
  return value.length >= minLength && value.length <= maxLength;
};

const SectionFour = () => {
  const [form, setForm] = useState<ContactFormState>({
    name: "",
    email: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<ContactFormState>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Låt användaren skriva normalt, sanitering görs endast vid submit
    setForm({ ...form, [name]: value });
    
    // Clear error for this field when user starts typing
    if (errors[name as keyof ContactFormState]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<ContactFormState> = {};

    // Validera namn
    if (!validateInput(form.name, 2, 50)) {
      newErrors.name = "Namn måste vara mellan 2-50 tecken";
    }

    // Validera e-post
    if (!isValidEmail(form.email)) {
      newErrors.email = "Ange en giltig e-postadress";
    }

    // Validera meddelande
    if (!validateInput(form.message, 10, 1000)) {
      newErrors.message = "Meddelandet måste vara mellan 10-1000 tecken";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validera formulär
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Extra sanitering innan skickning
      const sanitizedForm = {
        name: sanitizeInput(form.name),
        email: sanitizeInput(form.email),
        message: sanitizeInput(form.message)
      };

      // Skicka till din API
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          // Anti-CSRF header
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify(sanitizedForm),
      });

      // Skicka parallellt till Discord webhook om URL finns
      const discordWebhookUrl = process.env.NEXT_PUBLIC_DISCORD_WEBHOOK_URL;
      
      if (discordWebhookUrl) {
        const discordPayload = {
          embeds: [
            {
              title: "🔔 Nytt kontaktformulär",
              color: 0x11ac5c, // Grön färg i hex
              fields: [
                {
                  name: "👤 Namn",
                  value: sanitizedForm.name,
                  inline: true
                },
                {
                  name: "📧 E-post",
                  value: sanitizedForm.email,
                  inline: true
                },
                {
                  name: "💬 Meddelande",
                  value: sanitizedForm.message.length > 1000 ? sanitizedForm.message.substring(0, 1000) + "..." : sanitizedForm.message,
                  inline: false
                }
              ],
              timestamp: new Date().toISOString(),
              footer: {
                text: "Kontaktformulär"
              }
            }
          ]
        };

        // Skicka till Discord (låt det inte blockera huvudprocessen)
        fetch(discordWebhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(discordPayload),
        }).catch(error => {
          console.warn('Discord webhook failed:', error);
          // Logga men låt inte detta stoppa huvudfunktionaliteten
        });
      }

      if (res.ok) {
        setSubmitted(true);
        setForm({ name: '', email: '', message: '' });
        setErrors({});
      } else {
        const errorData = await res.json();
        alert(`Något gick fel: ${errorData.message || 'Försök igen!'}`);
      }
    } catch (error) {
      console.error('Contact form error:', error);
      alert('Serverfel. Kontrollera din internetanslutning och försök igen.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="px-6 py-20" id="contact">
      <h2 className="text-4xl md:text-5xl font-bold text-center text-[#1a1a1a] mb-12">Kontakta Oss</h2>
          
      <Card className="max-w-2xl mx-auto">
        <CardContent>
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div>
                <Label className="mb-1" htmlFor="name">Namn</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Ditt namn"
                  maxLength={50}
                  disabled={isLoading}
                  className={errors.name ? "border-red-500" : ""}
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                )}
              </div>

              <div>
                <Label className="mb-1" htmlFor="email">E-post</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="namn@example.com"
                  maxLength={100}
                  disabled={isLoading}
                  className={errors.email ? "border-red-500" : ""}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <Label className="mb-1" htmlFor="message">Meddelande</Label>
                <Textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Vad kan vi hjälpa dig med?"
                  maxLength={1000}
                  disabled={isLoading}
                  className={errors.message ? "border-red-500" : ""}
                />
                <div className="text-sm text-gray-500 mt-1">
                  {form.message.length}/1000 tecken
                </div>
                {errors.message && (
                  <p className="text-red-500 text-sm mt-1">{errors.message}</p>
                )}
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Skickar meddelande...
                  </>
                ) : (
                  'Skicka meddelande'
                )}
              </Button>
            </form>
          ) : (
            <div className="text-center py-8">
              <div className="text-green-600 text-lg font-medium mb-2">
                Tack för ditt meddelande!
              </div>
              <p className="text-gray-600">
                Vi återkommer så snart vi kan.
              </p>
              <Button 
                onClick={() => {
                  setSubmitted(false);
                  setForm({ name: '', email: '', message: '' });
                }}
                variant="outline"
                className="mt-4"
              >
                Skicka nytt meddelande
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
};

export default SectionFour;