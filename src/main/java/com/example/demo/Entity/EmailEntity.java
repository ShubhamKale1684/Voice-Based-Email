package com.example.demo.Entity;

import java.time.LocalDateTime;

public class EmailEntity {
	
	private double id;
	private LocalDateTime sentAt;
	private String reciepient;
	private String subject;
	private String body;
	private String name;
	public EmailEntity(String name, String reciepient, String subject, String body, LocalDateTime sentAt,double id) {
		this.reciepient = reciepient;
		this.subject = subject;
		this.body = body;
		this.sentAt = sentAt;
		this.id = id;
		this.name = name;
	}
	
	public EmailEntity() {

	}

	public EmailEntity(String name, String to, String subject, String body) {
		this.reciepient = to;
		this.subject = subject;
		this.body = body;
		this.name=name;
	}
	
    public String getName() {
	return name;
    }
    
    public void setName(String name) {
	this.name=name;
    }
	public String getReciepient() {
		return reciepient;
	}

	public void setReciepient(String reciepient) {
		this.reciepient = reciepient;
	}

	public String getSubject() {
		return subject;
	}

	public void setSubject(String subject) {
		this.subject = subject;
	}

	public String getBody() {
		return body;
	}

	public void setBody(String body) {
		this.body = body;
	}

	public void setId(double id) {
		this.id = id;
		
	}
	
	public double getId() {
		return id;
		
	}

	public void setSentAt(LocalDateTime localDateTime) {
		this.sentAt = localDateTime;
		
	}
	
	public LocalDateTime getSentAt() {
		return sentAt;
		
	}

	@Override
	public String toString() {
		return "EmailEntity [id=" + id + ", ldt=" + sentAt + ", reciepient=" + reciepient + ", subject=" + subject
				+ ", body=" + body + "]";
	}
	
}
