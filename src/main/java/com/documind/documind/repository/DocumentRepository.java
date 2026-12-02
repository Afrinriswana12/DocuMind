
package com.documind.documind.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.documind.documind.entity.Document;

public interface DocumentRepository extends JpaRepository<Document, Long> {

}
