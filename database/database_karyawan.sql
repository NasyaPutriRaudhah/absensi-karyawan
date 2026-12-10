CREATE DATABASE IF NOT EXISTS karyawan_db;

use karyawan_db;

create table jabatan (
	id_jabatan INT AUTO_INCREMENT PRIMARY KEY, 
    nama_jabatan varchar(255) Not null
);

create table departemen (
	id_departemen INT AUTO_INCREMENT PRIMARY KEY, 
    nama_departemen varchar(255) not null
);

create table karyawan (
	id_karyawan INT AUTO_INCREMENT PRIMARY KEY,
    nama varchar(100) NOT NULL, 
    id_jabatan INT not null,
    id_departemen INT not null, 
    alamat text,
    status_aktif tinyint(1) not null default 1,
    
    FOREIGN KEY (id_jabatan)
		REFERENCES jabatan(id_jabatan), 
	
    FOREIGN KEY (id_departemen)
		REFERENCES departemen(id_departemen)
);

create database if not exists autentikasi_db;

use autentikasi_db;

create table role (
	id_role INT AUTO_INCREMENT PRIMARY KEY, 
    nama_role varchar(100) NOT NULL
);

create table pengguna (
	id_pengguna INT AUTO_INCREMENT PRIMARY KEY,
	id_karyawan INT UNIQUE NOT NULL, 
    username varchar(100) UNIQUE NOT NULL, 
    password_akun varchar(255) not null, 
    id_role INT NOT NULL, 
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, 
    
    FOREIGN KEY (id_role)
		REFERENCES role(id_role)
);

create database if not exists kehadiran_db;
use kehadiran_db;

create table absen (
	id_absen INT AUTO_INCREMENT PRIMARY KEY, 
    id_karyawan INT not null, 
    waktu_in DATETIME NULL, 
    waktu_out DATETIME NULL, 
    tanggal date not null, 
    latitude decimal(10,8), 
    longitude decimal(11,8), 
    foto_bukti varchar(255) null,
    status varchar(200),
    keterangan text, 
    	
    UNIQUE (id_karyawan, tanggal)
);

